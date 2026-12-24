import { type ChatClient, createChatClient } from '@ably/chat';
import { createClient, type PubSubClient } from '@ably/pubsub-device';
import type { App } from 'vue';
import { readonly, ref } from 'vue';

import { requestTokenAblyApi } from '@/api/administrator/ably/request-token.api';

type AblyProvider = () => Promise<PubSubClient>;
type ChatProvider = () => Promise<ChatClient>;

export const DI = {
  ABLY: 'ably',
  ABLY_CHAT: 'ablyChat',
} as const;

export type RealtimeStatus = 'idle' | 'connecting' | 'connected' | 'unavailable';

const RETRY_BASE_MS = 2_000;
const RETRY_MAX_MS = 60_000;
const RETRY_MAX_ATTEMPTS = 8;

const status = ref<RealtimeStatus>('idle');
/** Read-only status for the UI (e.g. a small "Live updates unavailable" indicator). */
export const realtimeStatus = readonly(status);

let ablyInstance: PubSubClient | null = null;
let chatInstance: ChatClient | null = null;

// True while the app wants a connection (after first getAbly, until resetAbly).
let wanted = false;
// Incremented on every teardown, so async work started earlier can't revive a stale client.
let generation = 0;

let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryAttempts = 0;

function clearRetry() {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
}

function scheduleReconnect() {
  if (!wanted || retryTimer) return;

  if (retryAttempts >= RETRY_MAX_ATTEMPTS) {
    console.warn('[Ably] Giving up automatic reconnect until the network or tab state changes');
    return;
  }

  // Exponential backoff with jitter, so many clients don't retry at the same moment.
  const base = Math.min(RETRY_BASE_MS * 2 ** retryAttempts, RETRY_MAX_MS);
  const delay = base * (0.5 + Math.random() / 2);
  retryAttempts += 1;

  retryTimer = setTimeout(() => {
    retryTimer = null;
    void replaceClient();
  }, delay);
}

function createAblyClient(): PubSubClient {
  const client = createClient({
    autoConnect: false,
    echoMessages: false,
    authCallback: async (params, callback) => {
      try {
        const response = await requestTokenAblyApi(params);
        callback(null, response);
      } catch (error) {
        console.error('[Ably] Authentication failed:', error);
        callback(error instanceof Error ? error.message : String(error), null);
      }
    },
  });

  client.connection.on((change) => {
    // Ignore events from a client that was already replaced or reset.
    if (client !== ablyInstance) return;

    console.info('[Ably] Connection:', {
      state: change.current,
      reason: change.reason,
    });

    switch (change.current) {
    case 'connected':
      status.value = 'connected';
      retryAttempts = 0;
      clearRetry();
      break;
    case 'failed':
      // Terminal for this client instance: only a new client can recover.
      status.value = 'unavailable';
      scheduleReconnect();
      break;
    case 'suspended':
      // Ably keeps retrying suspended connections itself.
      status.value = 'unavailable';
      break;
    case 'closing':
    case 'closed':
      status.value = 'idle';
      break;
    default:
      // initialized, connecting, disconnected (Ably retries these itself)
      status.value = 'connecting';
    }
  });

  status.value = 'connecting';
  client.connect();
  return client;
}

/** Drop and close cached clients without changing whether a connection is wanted. */
async function teardown(): Promise<void> {
  generation += 1;

  const chat = chatInstance;
  const ably = ablyInstance;
  chatInstance = null;
  ablyInstance = null;

  try {
    await chat?.dispose();
  } catch (error) {
    console.error('[Ably] Failed to dispose chat client:', error);
  }

  try {
    ably?.close();
  } catch (error) {
    console.error('[Ably] Failed to close client:', error);
  }
}

/** Automatic recovery: replace a failed client with a fresh one. */
async function replaceClient(): Promise<void> {
  if (!wanted) return;

  await teardown();

  // resetAbly() (signout) may have run while we were tearing down.
  if (!wanted) return;

  ablyInstance ??= createAblyClient();
}

export async function getAbly(): Promise<PubSubClient> {
  wanted = true;
  ablyInstance ??= createAblyClient();
  return ablyInstance;
}

export async function getChat(): Promise<ChatClient> {
  const current = generation;
  const ably = await getAbly();

  // The client was replaced or reset while we were waiting: start over.
  if (current !== generation) {
    return getChat();
  }

  chatInstance ??= createChatClient(ably);
  return chatInstance;
}

/**
 * Stop wanting a connection and close everything.
 * Call on signout and before a different user signs in.
 */
export async function resetAbly(): Promise<void> {
  wanted = false;
  clearRetry();
  retryAttempts = 0;
  status.value = 'idle';

  await teardown();
}

// The network or tab state changed, so a fresh attempt is worthwhile again.
function retryNow() {
  if (!wanted || status.value !== 'unavailable') return;

  retryAttempts = 0;
  clearRetry();
  void replaceClient();
}

function onVisibilityChange() {
  if (document.visibilityState === 'visible') retryNow();
}

export const AblyPlugin = {
  install(app: App) {
    app.provide(DI.ABLY, getAbly as AblyProvider);
    app.provide(DI.ABLY_CHAT, getChat as ChatProvider);

    window.addEventListener('online', retryNow);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (import.meta.hot) {
      import.meta.hot.dispose(() => {
        window.removeEventListener('online', retryNow);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        void resetAbly();
      });
    }
  },
};
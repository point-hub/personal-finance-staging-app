
import {
  type Message,
  type PubSubClient,
  type RealtimeChannel,
} from '@ably/pubsub-device';
import { type Ref, ref, shallowRef } from 'vue';

import { useAuthStore } from '@/stores/auth.store';

import { useAbly } from './use-ably';
import { useNotification } from './use-notification';

interface IChannelState {
  channel: Ref<RealtimeChannel | null>;
  messages: Ref<Message[]>;
  isSubscribed: boolean;
  initializing: Promise<void> | null;
  subscribing: Promise<void> | null;
  handler: (message: Message) => void;
}

const registry: Record<string, IChannelState> = {};

export function useAblyChannel(channelName: string) {
  const { incrementUnread } = useNotification();

  // Resolve the provider during setup, where Vue injection is available.
  const ablyPromise: Promise<PubSubClient> = useAbly();

  if (!registry[channelName]) {
    const state: IChannelState = {
      channel: shallowRef<RealtimeChannel | null>(null),
      messages: ref<Message[]>([]),
      isSubscribed: false,
      initializing: null,
      subscribing: null,
      handler: (message: Message) => {
        state.messages.value.push(message);

        if (message.name === 'notifications:new') {
          incrementUnread();
        }
      },
    };

    registry[channelName] = state;
  }

  const state = registry[channelName];

  /**
   * Initializes the channel only once.
   * Concurrent calls share the same initialization promise.
   */
  const initChannel = async (): Promise<void> => {
    if (state.channel.value) {
      return;
    }

    if (!state.initializing) {
      const initializing = (async () => {
        const ably = await ablyPromise;
        state.channel.value = ably.channels.get(channelName);
      })();

      state.initializing = initializing;
    }

    const pending = state.initializing;

    try {
      await pending;
    } finally {
      if (state.initializing === pending) {
        state.initializing = null;
      }
    }
  };

  /**
   * Subscribes to the channel only once globally.
   */
  const subscribe = async (): Promise<void> => {
    const authStore = useAuthStore();

    if (!authStore.isAuthenticated) {
      return;
    }

    await initChannel();

    const channel = state.channel.value;

    if (!channel || state.isSubscribed) {
      return;
    }

    if (!state.subscribing) {
      const subscribing = (async () => {
        try {
          await channel.subscribe(state.handler);
          state.isSubscribed = true;
        } catch (error) {
          channel.unsubscribe(state.handler);
          throw error;
        }
      })();

      state.subscribing = subscribing;
    }

    const pending = state.subscribing;

    try {
      await pending;
    } finally {
      if (state.subscribing === pending) {
        state.subscribing = null;
      }
    }
  };

  /**
   * Publishes a message to the channel.
   */
  const publish = async (
    event: string,
    data: unknown,
  ): Promise<void> => {
    await initChannel();

    const channel = state.channel.value;

    if (!channel) {
      throw new Error(`Ably channel "${channelName}" is not initialized.`);
    }

    await channel.publish(event, data);
  };

  return {
    channel: state.channel,
    messages: state.messages,
    subscribe,
    publish,
  };
}

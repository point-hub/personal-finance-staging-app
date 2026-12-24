
import type { ChatClient } from '@ably/chat';
import { inject } from 'vue';

import { DI } from '@/plugins/ably';

type ChatProvider = () => Promise<ChatClient>;

export async function useAblyChat(): Promise<ChatClient> {
  const getChat = inject<ChatProvider>(DI.ABLY_CHAT);

  if (!getChat) {
    throw new Error('Ably plugin not installed');
  }

  return getChat();
}

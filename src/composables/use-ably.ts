import type { PubSubClient } from '@ably/pubsub-device';
import { inject } from 'vue';

import { DI } from '@/plugins/ably';

type AblyProvider = () => Promise<PubSubClient>;

export async function useAbly(): Promise<PubSubClient> {
  const getAbly = inject<AblyProvider>(DI.ABLY);

  if (!getAbly) {
    throw new Error('Ably plugin not installed');
  }

  return getAbly();
}
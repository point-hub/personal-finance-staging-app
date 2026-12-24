import { onMounted, ref, watch } from 'vue';

import { getAuditLogsApi } from '@/api/administrator/audit-logs/get.api';
import { useAblyChannel } from '@/composables/use-ably-channel';

import type { IAuditLog } from '../api/administrator/audit-logs/types';

const MAX_LOGS = 20;

export function useRecentLogs(userId: string | undefined) {
  const logs = ref<IAuditLog[]>([]);
  const loading = ref(false);
  const { messages, subscribe } = useAblyChannel(`notifications:${userId}`);

  async function load() {
    loading.value = true;
    try {
      const res = await getAuditLogsApi({
        search: { actor_id: userId },
        sort: '-created_at',
        page_size: MAX_LOGS,
      });
      logs.value = res.data.slice(0, MAX_LOGS);
    } catch (error) {
      console.error('[Logs] load failed:', error);
    } finally {
      loading.value = false;
    }
  }

  onMounted(async () => {
    try { await subscribe(); } catch (e) { console.error('[Ably] subscribe failed:', e); }
    await load();
  });

  watch(
    () => messages.value[messages.value.length - 1]?.id,
    () => {
      const message = messages.value[messages.value.length - 1];
      if (message?.name !== 'logs:new') return;

      const log = message.data.data;
      if (logs.value.some(l => l.operation_id === log.operation_id)) return; // dedupe

      logs.value = [log, ...logs.value].slice(0, MAX_LOGS); // newest first, capped
    },
  );

  return { logs, loading };
}
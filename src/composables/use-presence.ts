
import { onBeforeUnmount,onMounted } from 'vue';

import { updateLastSeenUserApi } from '../api/administrator/users/update-last-seen.api';

const HEARTBEAT_INTERVAL = 60_000; // 60 second

export const usePresence = () => {
  let timer: ReturnType<typeof setInterval> | null = null;
  let isRequesting = false;

  const updateLastSeen = async () => {
    if (isRequesting) return;

    isRequesting = true;

    try {
      await updateLastSeenUserApi();
    } catch (error) {
      console.error('[Presence] Failed to update last seen:', error);
    } finally {
      isRequesting = false;
    }
  };

  const start = () => {
    if (timer) return;

    void updateLastSeen();

    timer = setInterval(() => {
      void updateLastSeen();
    }, HEARTBEAT_INTERVAL);
  };

  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      start();
    } else {
      stop();
    }
  };

  onMounted(() => {
    start();

    document.addEventListener('visibilitychange', handleVisibilityChange);
  });

  onBeforeUnmount(() => {
    stop();

    document.removeEventListener('visibilitychange', handleVisibilityChange);
  });
};


import { onUnmounted } from 'vue';

export const useAbortController = () => {
  let controller: AbortController | null = null;

  const create = (): AbortSignal => {
    controller?.abort();

    controller = new AbortController();

    return controller.signal;
  };

  const abort = () => {
    controller?.abort();
    controller = null;
  };

  onUnmounted(abort);

  return {
    create,
    abort,
  };
};

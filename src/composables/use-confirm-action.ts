import { ref } from 'vue';

import { toast } from '@/toast';
import { newIdempotencyKey } from '@/utils/idempotency';

export interface IActionTarget {
  _id: string
  label: string
}

export type ActionApi = (
  id: string,
  payload: { reason: string },
  idempotencyKey: string,
) => Promise<unknown>

interface IOptions {
  api: ActionApi
  successMessage: (label: string) => string
  onSuccess?: () => void
}

export function useConfirmAction({ api, successMessage, onSuccess }: IOptions) {
  const modalRef = ref();
  const _id = ref<string>();
  const label = ref<string>('');
  let idempotencyKey = newIdempotencyKey();

  const toggleModal = (data: IActionTarget) => {
    _id.value = data._id;
    label.value = data.label;
    // new key per open: a retry after failure reuses it (safe),
    // acting on a different item gets a fresh one
    idempotencyKey = newIdempotencyKey();
    modalRef.value.toggleModal();
  };

  // errors are NOT caught here on purpose:
  // base-confirm-action-modal catches them, shows the toast and keeps the modal open
  const action = async (reason: string) => {
    await api(_id.value as string, { reason: reason }, idempotencyKey);
    toast(successMessage(label.value), { color: 'success' });
    onSuccess?.();
  };

  return { modalRef, label, toggleModal, action };
}
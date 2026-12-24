<script setup lang="ts">
import { computed } from 'vue';

import BaseConfirmActionModal from '@/components/base-confirm-action-modal.vue';
import { type ActionApi, useConfirmAction } from '@/composables/use-confirm-action';

type ActionType = 'archive' | 'restore' | 'delete'

const PRESETS: Record<ActionType, {
  verb: string
  color: 'danger' | 'primary'
  hint: string
}> = {
  archive: { verb: 'Archive', color: 'danger', hint: 'You can restore it later.' },
  restore: { verb: 'Restore', color: 'primary', hint: 'It will be active again.' },
  delete: { verb: 'Delete', color: 'danger', hint: 'This action cannot be undone.' },
};

const props = withDefaults(defineProps<{
  type: ActionType
  entityName: string
  api: ActionApi
  requireReason?: boolean
  requirePassword?: boolean
}>(), {
  requireReason: true,
  requirePassword: false,
});

// emits "done" after the API succeeds (modal is closed by the base modal)
const emit = defineEmits(['done']);

const preset = computed(() => PRESETS[props.type]);

const { modalRef, label, toggleModal, action } = useConfirmAction({
  api: (...args) => props.api(...args),
  successMessage: (l) => `${preset.value.verb} ${props.entityName} "${l}" success`,
  onSuccess: () => emit('done'),
});

const isLoading = computed(() => !!modalRef.value?.isLoading);

defineExpose({ toggleModal, isLoading });
</script>

<template>
  <base-confirm-action-modal
    ref="modalRef"
    :title="`${preset.verb} ${entityName}`"
    :confirm-text="preset.verb"
    :confirm-color="preset.color"
    :require-reason="requireReason"
    :require-password="requirePassword"
    :action="action"
  >
    <slot :label="label">
      <div>
        <p>Are you sure want to {{ preset.verb.toLowerCase() }} "<b>{{ label }}</b>"?</p>
        <p>{{ preset.hint }}</p>
      </div>
    </slot>
  </base-confirm-action-modal>
</template>
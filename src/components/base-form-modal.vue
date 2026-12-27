<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(defineProps<{
  title: string
  confirmText?: string
  cancelText?: string
  confirmColor?: 'danger' | 'primary' | 'secondary'
  action: () => Promise<void>
}>(), {
  confirmText: 'Save',
  cancelText: 'Cancel',
  confirmColor: 'primary',
});

const showModal = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');

function open() {
  errorMessage.value = '';
  showModal.value = true;
}

function close() {
  if (!isLoading.value) showModal.value = false;
}

async function submit() {
  if (isLoading.value) return;
  isLoading.value = true;
  errorMessage.value = '';

  try {
    await props.action();
    showModal.value = false;
    setTimeout(() => {
      isLoading.value = false;
    }, 1000);
  } catch (error) {
    // keep the modal open so the input isn't lost
    errorMessage.value = error instanceof Error ? error.message : 'Could not save. Try again.';
    isLoading.value = false;
  }
}

defineExpose({ open, close, isLoading });
</script>

<template>
  <base-modal :title="title" :is-open="showModal" @on-close="close">
    <div class="max-h-90vh overflow-auto">
      <div class="space-y-4">
        <fieldset class="flex min-w-0 flex-col gap-2" :disabled="isLoading">
          <slot />
        </fieldset>

        <div class="flex gap-2 mt-3">
          <base-button :color="confirmColor" :disabled="isLoading" @click="submit">{{ confirmText }}</base-button>
          <base-button color="secondary" :disabled="isLoading" @click="close">{{ cancelText }}</base-button>
        </div>
      </div>
    </div>
  </base-modal>
</template>
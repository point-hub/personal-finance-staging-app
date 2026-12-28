<script setup lang="ts">
import { ref } from 'vue';

import { createMasterSupplierGroupApi } from '@/api/master/supplier-groups/create.api.js';
import BaseFormModal from '@/components/base-form-modal.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency';

import { useForm } from './create-master-chart-of-account-group-form';

export interface SupplierGroupForm { name: string; }

const emit = defineEmits<{ done: [] }>();

const modalRef = ref<InstanceType<typeof BaseFormModal>>();
const form = useForm();

function open() {
  if (modalRef.value?.isLoading) return;
  form.reset();
  modalRef.value?.open();
}

async function action() {
  form.clearErrors();

  const name = form.data.name?.trim();
  if (!name) {
    form.setErrors({ name: ['The name field is required.'] });
    throw new Error('Please check the form.');
  }

  try {
    await createMasterSupplierGroupApi({ name }, newIdempotencyKey());
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    // rethrow so the modal stays open and the success code is skipped
    throw error;
  }

  toast(`Create Master Supplier Group "${name}" success`, { color: 'success' });
  emit('done');
}

defineExpose({ open });
</script>

<template>
  <base-form-modal ref="modalRef" title="Create Master Supplier Group" confirm-text="Create" :action="action">
    <base-input layout="v" label="Name" v-model="form.data.name" :errors="form.errors.name" required />
  </base-form-modal>
</template>
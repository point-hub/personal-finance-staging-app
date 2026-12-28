<script setup lang="ts">
import { ref } from 'vue';

import type { IMasterSupplierGroupData } from '@/api/master/supplier-groups/get.api.js';
import { updateMasterSupplierGroupApi } from '@/api/master/supplier-groups/update.api.js';
import BaseFormModal from '@/components/base-form-modal.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency';

import { useForm } from './edit-master-chart-of-account-group-form';

export interface SupplierGroupForm { name: string; }

const emit = defineEmits<{ done: [] }>();

const modalRef = ref<InstanceType<typeof BaseFormModal>>();
const id = ref('');
const form = useForm();
const idempotencyKey = ref();

function open(group: IMasterSupplierGroupData & { code: string; notes?: string }) {
  if (modalRef.value?.isLoading) return;
  id.value = group._id;
  form.reset();
  form.setData({ name: group.name });
  idempotencyKey.value = newIdempotencyKey();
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
    await updateMasterSupplierGroupApi(id.value, { name }, idempotencyKey.value);
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    throw error;
  }

  toast(`Update Master Supplier Group "${name}" success`, { color: 'success' });
  emit('done');
}

defineExpose({ open });
</script>

<template>
  <base-form-modal ref="modalRef" title="Edit Master Supplier Group" confirm-text="Update" :action="action">
    <base-input layout="v" label="Name" v-model="form.data.name" :errors="form.errors.name" required />
  </base-form-modal>
</template>
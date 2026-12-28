<script setup lang="ts">
import { ref } from 'vue';

import type { IMasterCustomerGroupData } from '@/api/master/customer-groups/get.api';
import { updateMasterCustomerGroupApi } from '@/api/master/customer-groups/update.api';
import BaseFormModal from '@/components/base-form-modal.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency';

import { useForm } from './edit-master-customer-group-form';

export interface CustomerGroupForm { name: string; }

const emit = defineEmits<{ done: [] }>();

const modalRef = ref<InstanceType<typeof BaseFormModal>>();
const id = ref('');
const form = useForm();
const idempotencyKey = ref();

function open(group: IMasterCustomerGroupData & { code: string; notes?: string }) {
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
    await updateMasterCustomerGroupApi(id.value, { name }, idempotencyKey.value);
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    throw error;
  }

  toast(`Update Master Customer Group "${name}" success`, { color: 'success' });
  emit('done');
}

defineExpose({ open });
</script>

<template>
  <base-form-modal ref="modalRef" title="Edit Master Customer Group" confirm-text="Update" :action="action">
    <base-input layout="v" label="Name" v-model="form.data.name" :errors="form.errors.name" required />
  </base-form-modal>
</template>
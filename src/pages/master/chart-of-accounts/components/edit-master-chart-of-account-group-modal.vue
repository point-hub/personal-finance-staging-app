<script setup lang="ts">
import { ref } from 'vue';

import type { IMasterChartOfAccountData } from '@/api/master/chart-of-accounts/get.api';
import { updateMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/update.api';
import BaseFormModal from '@/components/base-form-modal.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency';

import { useForm } from './edit-master-chart-of-account-group-form';

export interface ChartOfAccountGroupForm { code: string; name: string; }

const emit = defineEmits<{ done: [] }>();

const modalRef = ref<InstanceType<typeof BaseFormModal>>();
const id = ref('');
const form = useForm();
const idempotencyKey = ref('');

function open(group?: IMasterChartOfAccountData) {
  if (!group?._id || modalRef.value?.isLoading) return;
  id.value = group._id;
  form.reset();
  form.clearErrors();
  form.setData({ code: group.code ?? '', name: group.name ?? '' });
  idempotencyKey.value = newIdempotencyKey();
  modalRef.value?.open();
}

async function action() {
  form.clearErrors();

  const code = form.data.code?.trim();
  const name = form.data.name?.trim();

  const errors: Record<string, string[]> = {};
  if (!code) errors.code = ['The code field is required.'];
  if (!name) errors.name = ['The name field is required.'];

  if (Object.keys(errors).length > 0) {
    form.setErrors(errors);
    throw new Error('Please check the form.');
  }

  try {
    await updateMasterChartOfAccountApi(id.value, { code, name }, idempotencyKey.value);
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    // rethrow so the modal stays open and the success code is skipped
    throw error;
  }

  toast(`Update Chart of Account Group "${name}" success`, { color: 'success' });
  emit('done');
}

defineExpose({ open });
</script>

<template>
  <base-form-modal ref="modalRef" title="Edit Chart of Account Group" confirm-text="Update" :action="action">
    <base-input layout="v" label="Code" v-model="form.data.code" :errors="form.errors.code" required />
    <base-input layout="v" label="Name" v-model="form.data.name" :errors="form.errors.name" required />
  </base-form-modal>
</template>
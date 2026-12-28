<script setup lang="ts">
import { ref } from 'vue';

import { createMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/create.api';
import type { IMasterChartOfAccountData } from '@/api/master/chart-of-accounts/get.api';
import BaseFormModal from '@/components/base-form-modal.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency';

import { useForm } from './create-master-chart-of-account-group-form';

export interface ChartOfAccountGroupForm { code: string; name: string; }

const emit = defineEmits<{ done: [] }>();

const modalRef = ref<InstanceType<typeof BaseFormModal>>();
const parent = ref<IMasterChartOfAccountData>();
const form = useForm();

function open(parentGroup?: IMasterChartOfAccountData) {
  if (!parentGroup || modalRef.value?.isLoading) return;
  parent.value = parentGroup;
  form.reset();
  form.clearErrors();
  modalRef.value?.open();
}

async function action() {
  form.clearErrors();

  const code = form.data.code?.trim();
  const name = form.data.name?.trim();

  const errors: Record<string, string[]> = {};
  if (!code) errors.code = ['The code field is required.'];
  if (!name) errors.name = ['The name field is required.'];

  if (Object.keys(errors).length > 0 || !parent.value) {
    form.setErrors(errors);
    throw new Error('Please check the form.');
  }

  const { _id, ancestors = [], normal_balance } = parent.value;

  try {
    await createMasterChartOfAccountApi({
      code,
      name,
      parent_id: _id,
      ancestors: [...ancestors, _id],
      normal_balance,
      is_postable: false,
      is_archived: false,
    }, newIdempotencyKey());
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    // rethrow so the modal stays open and the success code is skipped
    throw error;
  }

  toast(`Create Chart of Account Group "${name}" success`, { color: 'success' });
  emit('done');
}

defineExpose({ open });
</script>

<template>
  <base-form-modal ref="modalRef" title="Create Chart of Account Group" confirm-text="Create" :action="action">
    <base-input layout="v" label="Parent" :model-value="`${parent?.code} - ${parent?.name}`" disabled />
    <base-input layout="v" label="Code" v-model="form.data.code" :errors="form.errors.code" required />
    <base-input layout="v" label="Name" v-model="form.data.name" :errors="form.errors.name" required />
  </base-form-modal>
</template>
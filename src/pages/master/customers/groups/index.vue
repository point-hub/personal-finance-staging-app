<script setup lang="ts">
import { ref } from 'vue';

import { createMasterCustomerGroupApi } from '@/api/master/customer-groups/create.api.ts';
import { useAuthStore } from '@/stores/auth.store.ts';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardForm from './card-form.vue';
import CardTable from './card-table.vue';
import { useForm } from './form.ts';

const authStore = useAuthStore();

const cardTableRef = ref<InstanceType<typeof CardTable> | null>(null);
const form = useForm();
const isSaving = ref(false);
const idempotencyKey = ref(newIdempotencyKey());

const save = async () => {
  try {
    isSaving.value = true;
    const response = await createMasterCustomerGroupApi(form.data, idempotencyKey.value);
    if (response?.inserted_id) {
      toast('Create success', { color: 'success' });
      idempotencyKey.value = newIdempotencyKey();
      cardTableRef.value?.resetPageAndFetch();
    }
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  } finally {
    isSaving.value = false;
  }
};
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs />
    <div class="flex flex-col lg:flex-row gap-2">
      <card-table ref="cardTableRef" />
    </div>
  </div>
</template>

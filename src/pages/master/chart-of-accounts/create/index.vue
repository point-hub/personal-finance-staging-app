<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { createMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/create.api.ts';
import { getMasterChartOfAccountsApi } from '@/api/master/chart-of-accounts/get.api.ts';
import router from '@/router';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardForm from './card-form.vue';
import CardNotes from './card-notes.vue';
import { useForm } from './form';

const route = useRoute();
const form = useForm();
const isSaving = ref(false);
const parentValue = ref();
const idempotencyKey = newIdempotencyKey();

onMounted(async () => {
  const parentId = route.query.parent_id;
  if (typeof parentId !== 'string') return;

  const response = await getMasterChartOfAccountsApi({
    filter: { _id: parentId },
    page_size: 1,
  });
  const parent = response.data.find((account) => account._id === parentId);
  if (!parent) return;

  form.data.parent_id = parent._id;
  parentValue.value = parent.code + ' - ' + parent.name;
  form.data.normal_balance = parent.normal_balance;
});

const save = async () => {
  try {
    isSaving.value = true;
    const response = await createMasterChartOfAccountApi(form.data, idempotencyKey);
    if (response?.inserted_id) {
      toast('Create success', { color: 'success' });
      await router.push(`/master/chart-of-accounts/${response.inserted_id}`);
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
    <card-form v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" :parent-name="parentValue" />
    <card-notes v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="save">Save</base-button>
    </div>
  </div>
</template>

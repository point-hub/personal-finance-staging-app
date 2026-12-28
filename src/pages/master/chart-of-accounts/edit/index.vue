<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/find-by-id.api.ts';
import { updateMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/update.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import router from '@/router';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardForm from './card-form.vue';
import CardNotes from './card-notes.vue';
import { useForm } from './form';

const form = useForm();
const parent = ref();
const route = useRoute();

const isLoading = ref(false);
const isSaving = ref(false);

onMounted(async () => {
  try {
    isLoading.value = true;
    const response = await findMasterChartOfAccountApi(route.params.id as string);
    if (response) {
      parent.value = response.parent;
      form.setData({
        code: response.code,
        name: response.name,
        normal_balance: response.normal_balance,
        account_role: response.account_role,
        subledger: response.subledger,
        is_private: response.is_private,
        notes: response.notes,
      });
    }
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  } finally {
    isLoading.value = false;
  }
});

const idempotencyKey = newIdempotencyKey();
const update = async () => {
  try {
    isSaving.value = true;
    const response = await updateMasterChartOfAccountApi(route.params.id as string, form.data, idempotencyKey);
    if (response?.matched_count) {
      toast('Update success', { color: 'success' });
      await router.push(`/master/chart-of-accounts/${route.params.id}`);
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
  <app-container :is-loading="isLoading">
    <card-breadcrumbs :identifier="form.data.code" />

    <card-form v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" :parent="parent" />
    <card-notes v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="update">Update</base-button>
    </div>
  </app-container>
</template>

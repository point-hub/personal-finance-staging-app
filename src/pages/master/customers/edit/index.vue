<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterCustomerApi } from '@/api/master/customers/find-by-id.api.ts';
import { updateMasterCustomerApi } from '@/api/master/customers/update.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import router from '@/router';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardForm from './card-form.vue';
import CardGroup from './card-group.vue';
import CardNotes from './card-notes.vue';
import { useForm } from './form.ts';

const form = useForm();
const route = useRoute();

const isLoading = ref(false);
const isSaving = ref(false);

onMounted(async () => {
  try {
    isLoading.value = true;
    const response = await findMasterCustomerApi(route.params.id as string);
    if (response) {
      form.setData({
        code: response.code,
        name: response.name,
        email: response.email,
        phone: response.phone,
        address: response.address,
        group_id: response.group?._id,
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
    const response = await updateMasterCustomerApi(route.params.id as string, form.data, idempotencyKey);
    if (response?.matched_count) {
      toast('Update success', { color: 'success' });
      await router.push(`/master/customers/${route.params.id}`);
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

    <card-form v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-group v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-notes v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-reason v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="update">Update</base-button>
    </div>
  </app-container>
</template>

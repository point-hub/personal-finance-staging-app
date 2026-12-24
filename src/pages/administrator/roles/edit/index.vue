<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findRoleApi } from '@/api/administrator/roles/find-by-id.api.ts';
import { updateRoleApi } from '@/api/administrator/roles/update.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import router from '@/router';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardForm from './card-form.vue';
import CardNotes from './card-notes.vue';
import CardPermissions from './card-permissions.vue';
import { useForm } from './form';

const form = useForm();
const route = useRoute();

const isLoading = ref(false);
const isSaving = ref(false);
const idempotencyKey = newIdempotencyKey();

onMounted(async () => {
  try {
    isLoading.value = true;
    const response = await findRoleApi(route.params.id as string);
    if (response) {
      form.setData({
        name: response.name,
        notes: response.notes,
        permissions: [...response.permissions],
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

const update = async () => {
  try {
    isSaving.value = true;
    const response = await updateRoleApi(route.params.id as string, form.data, idempotencyKey);
    if (response?.matched_count) {
      toast('Update success', { color: 'success' });
      await router.push(`/administrator/roles/${route.params.id}`);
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
    <card-breadcrumbs />

    <card-form v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-permissions v-model:data="form.data" v-model:is-saving="isSaving" />
    <card-notes v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="update">Update</base-button>
    </div>
  </app-container>
</template>

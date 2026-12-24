<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { findUserApi } from '@/api/administrator/users/find-by-id.api.ts';
import { updateUserApi } from '@/api/administrator/users/update.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardForm from './card-form.vue';
import { useForm } from './form';

const isSaving = ref(false);
const isLoading = ref(false);
const selectedRole = ref();
const form = useForm();
const authStore = useAuthStore();
const idempotencyKey = newIdempotencyKey();

onMounted(async () => {
  try {
    isLoading.value = true;
    const response = await findUserApi(authStore.authUser?._id as string);

    form.setData({
      name: response.name,
    });

    if (response.role) {
      selectedRole.value = {
        label: response.role.name,
        value: response.role._id,
      };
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

const onSave = async () => {
  try {
    isSaving.value = true;
    await updateUserApi(authStore.authUser?._id as string, form.data, idempotencyKey);
    toast('Update success', { color: 'success' });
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
    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="onSave">Save</base-button>
    </div>
  </app-container>
</template>

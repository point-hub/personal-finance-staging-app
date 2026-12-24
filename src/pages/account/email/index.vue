<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { findUserApi } from '@/api/administrator/users/find-by-id.api.ts';
import { updateEmailUserApi } from '@/api/administrator/users/update-email.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import PasswordConfirmationModal from '@/components/password-confirmation-modal/index.vue';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardEmail from './card-email.vue';
import { useForm } from './form';

const form = useForm();

const isSaving = ref(false);
const isLoading = ref(false);
const passwordConfirmationModalRef = ref();
const authStore = useAuthStore();
const idempotencyKey = newIdempotencyKey();

onMounted(async () => {
  try {
    isLoading.value = true;
    const response = await findUserApi(authStore.authUser?._id as string);

    form.setData({
      email: response.email,
    });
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
    await updateEmailUserApi(authStore.authUser?._id as string, form.data, idempotencyKey);
    toast('Update success, Until verification is completed, your account will continue to use your existing email address.', { color: 'success', timer: 10000 });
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

const onSubmit = () => {
  passwordConfirmationModalRef.value.toggleModal();
};

const onPasswordConfirmed = async () => {
  await onSave();
};
</script>

<template>
  <password-confirmation-modal ref="passwordConfirmationModalRef" @confirmed="onPasswordConfirmed" />
  <app-container :is-loading="isLoading">
    <card-breadcrumbs />

    <card-email v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />

    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="onSubmit">Save</base-button>
    </div>
  </app-container>
</template>

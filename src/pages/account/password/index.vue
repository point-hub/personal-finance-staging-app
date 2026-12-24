<script setup lang="ts">
import { ref } from 'vue';

import { updatePasswordUserApi } from '@/api/administrator/users/update-password.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardPassword from './card-password.vue';
import { useForm } from './form';

const isSaving = ref(false);
const isLoading = ref(false);
const form = useForm();
const authStore = useAuthStore();
const idempotencyKey = newIdempotencyKey();

const onSave = async () => {
  try {
    isSaving.value = true;

    if ((form.errors.new_password?.length ?? 0) > 0) {
      return toast('Please use a strong password', { color: 'danger' });
    }

    if (!form.isPasswordConfirmed.value) {
      form.errors.confirm_password = ['Password doesn\'t match'];
      return toast('Password confirmation doesn\'t match', { color: 'danger' });
    }

    await updatePasswordUserApi(authStore.authUser?._id as string, form.data, idempotencyKey);
    form.reset();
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

    <card-password
      v-model:data="form.data"
      v-model:errors="form.errors"
      v-model:is-saving="isSaving"
      :validate-new-password="form.validatePassword"
      :validate-confirmation-password="form.validateConfirmationPassword"
    />

    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="onSave">Save</base-button>
    </div>
  </app-container>
</template>

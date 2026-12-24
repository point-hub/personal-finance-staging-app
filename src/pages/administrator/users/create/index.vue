<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { createUserApi } from '@/api/administrator/users/create.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardEmail from './card-email.vue';
import CardForm from './card-form.vue';
import CardNotes from './card-notes.vue';
import CardPassword from './card-password.vue';
import CardRole from './card-role.vue';
import { useForm } from './form';

const router = useRouter();
const form = useForm();

const isSaving = ref(false);
let idempotencyKey = newIdempotencyKey();

const validate = (): boolean => {
  form.clearErrors();
  form.validatePassword();

  if (!form.data.password) {
    form.errors.password = ['Password is required'];
  }

  if (form.errors.password.length > 0) {
    toast('Please use a strong password', { color: 'danger' });
    return false;
  }

  if (!form.isPasswordConfirmed.value) {
    form.errors.confirm_password = ["Password doesn't match"];
    toast('Password confirmation does not match', { color: 'danger' });
    return false;
  }

  return true;
};

const onSave = async () => {
  if (!validate()) return;

  try {
    isSaving.value = true;

    const { email, name, username, role_id, password, notes } = form.data;
    const response = await createUserApi(
      { email, name, username, role_id, password, notes },
      idempotencyKey,
    );

    if (!response?.inserted_id) {
      toast('Create finished, but no ID was returned', { color: 'danger' });
      return;
    }

    toast('Create success', { color: 'success' });
    await router.push(`/administrator/users/${response.inserted_id}`);
  } catch (error) {
    const errorResponse = handleError(error);

    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
      // The payload was rejected, so the next attempt is a different request.
      idempotencyKey = newIdempotencyKey();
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
  <app-container>
    <card-breadcrumbs />
    <card-form v-model:data="form.data" v-model:errors="form.errors" :is-saving="isSaving" />
    <card-email v-model:data="form.data" v-model:errors="form.errors" :is-saving="isSaving" />
    <card-role v-model:data="form.data" v-model:errors="form.errors" :is-saving="isSaving" />
    <card-password
      v-model:data="form.data"
      v-model:errors="form.errors"
      :is-saving="isSaving"
      :validate-new-password="form.validatePassword"
      :validate-confirmation-password="form.validateConfirmationPassword"
    />
    <card-notes v-model:data="form.data" v-model:errors="form.errors" :is-saving="isSaving" />
    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="onSave">Save</base-button>
    </div>
  </app-container>
</template>
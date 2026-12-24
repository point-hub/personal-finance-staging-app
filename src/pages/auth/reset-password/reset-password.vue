<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { resetPasswordApi } from '@/api/administrator/auth/reset-password.api.ts';
import { usePassword } from '@/composables/use-password.ts';
import { toast } from '@/toast.ts';
import { handleError } from '@/utils/api.ts';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import { useForm } from './form.ts';

const isLoading = ref(false);
const route = useRoute();
const router = useRouter();
const form = useForm();
const passwordStore = reactive(usePassword());
const idempotencyKey = newIdempotencyKey();

const onSubmit = async () => {
  try {
    isLoading.value = true;

    if ((form.errors.password?.length ?? 0) > 0) {
      return toast('Please use strong password', { color: 'danger' });
    }

    if (!form.isPasswordConfirmed.value) {
      form.errors.confirm_password = ['Password doesn\'t match'];
      return toast('Password confirmation not match', { color: 'danger' });
    }

    const response = await resetPasswordApi({
      code: route.query.code as string,
      password: form.data.password,
    }, idempotencyKey);
    if (response?.modified_count === 1) {
      form.reset();
      toast('Reset password success', { color: 'success' });
      router.push('/signin');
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
    isLoading.value = false;
  }
};
</script>

<template>
  <base-card title="Reset Password" class="max-w-xl">
    <div class="flex flex-col gap-8">
      <div class="flex flex-col gap-4">
        <base-input label="New Password" layout="vertical"
          required
          :disabled="isLoading"
          :type="passwordStore.type"
          v-model="form.data.password"
          :errors="form.errors.password"
          @keyup="form.validatePassword()"
          @keyup.enter="onSubmit"
          :reset-errors-on-update="false"
        >
          <template #suffix>
            <base-button @click="passwordStore.toggle" variant="text" color="secondary">
              <base-icon icon="i-fa-regular:eye" />
            </base-button>
          </template>
        </base-input>
        <base-input label="Password Confirmation" layout="vertical"
          required
          :disabled="isLoading"
          :type="passwordStore.type"
          v-model="form.data.confirm_password"
          :errors="form.errors.confirm_password"
          @keyup="form.validateConfirmationPassword()"
          @keyup.enter="onSubmit"
          :reset-errors-on-update="false"
        >
          <template #suffix>
            <base-button @click="passwordStore.toggle" variant="text" color="secondary">
              <base-icon icon="i-fa-regular:eye" />
            </base-button>
          </template>
        </base-input>
      </div>
      <base-button @click="onSubmit" :is-loading="isLoading" color="primary">Reset Password</base-button>
    </div>
    <div class="mt-4">Remember your password? <router-link to="/signin" class="text-blue-600">Sign In</router-link></div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';

import { requestEmailVerificationApi } from '@/api/administrator/auth/request-email-verification.api.ts';
import { handleError } from '@/utils/api.ts';

import { useForm } from './form.ts';
import VerifySuccess from './verify-success.vue';

const status = ref<'pending' | 'success'>('pending');
const route = useRoute();
const form = useForm();

form.data.email = route.query.email?.toString() ?? '';

const onSubmit = async () => {
  try {
    const response = await requestEmailVerificationApi({ email: form.data.email });
    if (response) {
      form.reset();
      status.value = 'success';
    }
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
  }
};
</script>

<template>
  <base-card class="max-w-xl" v-if="status === 'pending'">
    <div class="flex flex-col gap-8">
      <div>
        <h3 class="text-xl font-bold">Please verify your email address. </h3>
        <p>If you haven't received the verification email or your verification link has expired, please submit the form below to get a new verification link.</p>
      </div>
      <div class="flex flex-col gap-4">
        <base-input
          label="Email"
          layout="vertical"
          autofocus
          v-model="form.data.email"
          :errors="form.errors.email"
        />
      </div>
      <base-button @click="onSubmit" type="submit" color="primary">Request Email Verification</base-button>
    </div>
  </base-card>
  <verify-success v-if="status === 'success'" />
</template>

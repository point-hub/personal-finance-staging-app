<script setup lang="ts">
import { AxiosError } from 'axios';
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { verifyEmailApi } from '@/api/administrator/auth/verify-email.api.ts';

import AlreadyVerified from './already-verified.vue';
import { useForm } from './form';
import VerifyFailed from './verify-failed.vue';
import VerifySuccess from './verify-success.vue';

const status = ref<'pending' | 'failed' | 'already-verified' | 'success'>('pending');
const route = useRoute();
const form = useForm();

form.data.code = route.query.code?.toString() ?? '';

onMounted(async () => {
  if (form.data.code) {
    await onSubmit();
  }
});

const onSubmit = async () => {
  try {
    const response = await verifyEmailApi({ code: form.data.code });
    if (response) {
      form.reset();
      status.value = 'success';
    }
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.status === 409) {
        status.value = 'already-verified';
      } else if (error.status === 422) {
        status.value = 'failed';
      }
    }
  }
};
</script>

<template>
  <base-card class="max-w-xl" v-if="status === 'pending'">
    <p class="w-full h-32 flex items-center justify-center gap-2 text-center text-xl">
      <base-loader type="classic" sample="2" />
    </p>
    <div class="flex flex-col gap-8 hidden!">
      <div class="flex flex-col gap-4">
        <base-input
          label="Code"
          layout="vertical"
          autofocus
          v-model="form.data.code"
          :errors="form.errors.code"
        />
      </div>
      <base-button @click="onSubmit" type="submit" color="primary">Verify Email</base-button>
    </div>
  </base-card>
  <verify-success v-if="status === 'success'" />
  <verify-failed v-if="status === 'failed'" />
  <already-verified v-if="status === 'already-verified'" />
</template>

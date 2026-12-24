<script setup lang="ts">
import { usePassword } from '@/composables/use-password';

import { type IForm, type IFormError } from './form';

defineProps<{
  validateConfirmationPassword: () => void
  validateNewPassword: () => void
  isSaving?: boolean
}>();

const data = defineModel<Pick<IForm, 'password' | 'confirm_password'>>('data', { required: true });
const errors = defineModel<Pick<IFormError, 'password' | 'confirm_password'>>('errors', { required: true });
const { type, toggle } = usePassword();
</script>

<template>
  <base-card title="Password">
    <div class="flex flex-col gap-2">
      <base-input
        label="Password"
        required
        :disabled="isSaving"
        :type="type"
        v-model="data.password"
        :errors="errors.password"
        @keyup="validateNewPassword()"
        :reset-errors-on-update="false"
      >
        <template #suffix>
          <button @click="toggle" variant="text" color="secondary">
            <base-icon icon="i-fa-regular:eye" />
          </button>
        </template>
      </base-input>
      <base-input
        label="Password Confirmation"
        required
        :disabled="isSaving"
        :type="type"
        v-model="data.confirm_password"
        :errors="errors.confirm_password"
        @keyup="validateConfirmationPassword()"
        :reset-errors-on-update="false"
      >
        <template #suffix>
          <button @click="toggle" variant="text" color="secondary">
            <base-icon icon="i-fa-regular:eye" />
          </button>
        </template>
      </base-input>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

<script setup lang="ts">
import { type IForm, type IFormError } from './form';

const isSaving = defineModel('is-saving', { default: false });

const data = defineModel<IForm>('data', { required: true });
const errors = defineModel<IFormError>('errors', { required: true });
</script>

<template>
  <base-card title="User Information">
    <div class="flex flex-col gap-2">
      <base-input required v-model="data.username" label="Username" :errors="errors.username" :disabled="isSaving" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

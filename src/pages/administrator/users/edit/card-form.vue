<script setup lang="ts">
import { type IForm, type IFormError } from './form';

const data = defineModel<IForm>('data', { required: true });
const errors = defineModel<Pick<IFormError, 'name'>>('errors', { required: true });
const isSaving = defineModel('is-saving', { default: false });
</script>

<template>
  <base-card title="User Information">
    <div class="flex flex-col gap-2">
      <base-input v-model="data.name" label="Name" :errors="errors.name" :disabled="isSaving" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

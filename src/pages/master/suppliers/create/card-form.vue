<script setup lang="ts">
import { type IForm, type IFormError } from './form';

defineProps<{
  isSaving?: boolean
}>();

const data = defineModel<Partial<IForm>>('data', { required: true });
const errors = defineModel<Partial<IFormError>>('errors', { required: true });
</script>

<template>
  <base-card title="Master Supplier">
    <div class="flex flex-col gap-4 my-5">
      <base-input layout="horizontal" label="Code" required v-model="data.code" :errors="errors.code" :disabled="isSaving" />
      <base-input layout="horizontal" label="Name" required v-model="data.name" :errors="errors.name" :disabled="isSaving" />
      <base-input layout="horizontal" label="Email" required v-model="data.name" :errors="errors.name" :disabled="isSaving" />
      <base-input layout="horizontal" label="Phone" required v-model="data.name" :errors="errors.name" :disabled="isSaving" />
      <base-input layout="horizontal" label="Address" required v-model="data.name" :errors="errors.name" :disabled="isSaving" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

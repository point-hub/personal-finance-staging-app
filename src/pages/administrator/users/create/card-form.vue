<script setup lang="ts">
import { type IForm, type IFormError } from './form';

const data = defineModel<Pick<IForm, 'name' | 'username'>>('data', { required: true });
const errors = defineModel<Pick<IFormError, 'name' | 'username'>>('errors', { required: true });

defineProps<{
  isSaving?: boolean
}>();
</script>

<template>
  <base-card title="User Information">
    <div class="flex flex-col gap-2">
      <base-input required v-model="data.name" label="Name" :errors="errors.name" :disabled="isSaving" />
      <base-input required v-model="data.username" label="Username" :errors="errors.username" :disabled="isSaving" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

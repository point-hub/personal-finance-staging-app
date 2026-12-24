<script setup lang="ts">
import { type IForm, type IFormError } from './form';

defineProps<{
  isSaving?: boolean
}>();

const data = defineModel<Partial<IForm>>('data', { required: true });
const errors = defineModel<Partial<IFormError>>('errors', { required: true });
</script>

<template>
  <base-card title="Notes">
    <div class="flex flex-col gap-2">
      <base-textarea :min-height="128" v-model="data.notes" :errors="errors.notes" :disabled="isSaving" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

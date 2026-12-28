<script setup lang="ts">
import SelectMasterCustomerGroup from '../components/select-master-customer-group.vue';
import { type IForm, type IFormError } from './form.ts';

defineProps<{
  isSaving?: boolean
}>();

const data = defineModel<Partial<IForm>>('data', { required: true });
const errors = defineModel<Partial<IFormError>>('errors', { required: true });
</script>

<template>
  <base-card title="Customer Group">
    <div class="flex flex-col gap-4 my-5">
      <select-master-customer-group layout="horizontal" label="Group" v-model="data.group_id" :errors="errors.group_id" :disabled="isSaving" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

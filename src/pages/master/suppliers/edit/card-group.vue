<script setup lang="ts">
import SelectMasterSupplierGroup from '../components/select-master-supplier-group.vue';
import { type IForm, type IFormError } from './form';

defineProps<{
  isSaving?: boolean
}>();

const data = defineModel<Partial<IForm>>('data', { required: true });
const errors = defineModel<Partial<IFormError>>('errors', { required: true });
</script>

<template>
  <base-card title="Supplier Group">
    <div class="flex flex-col gap-4 my-5">
      <select-master-supplier-group layout="horizontal" label="Group" v-model="data.group_id" :errors="errors.group_id" :disabled="isSaving" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

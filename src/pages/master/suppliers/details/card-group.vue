<script setup lang="ts">
import type { IMasterSupplierResponse } from '@/api/master/suppliers/find-by-id.api.ts';

defineProps<{
  data?: IMasterSupplierResponse
  isSaving?: boolean
}>();
</script>

<template>
  <base-card title="Supplier Group">
    <div class="flex flex-col gap-4 my-5">
      <base-input layout="horizontal" label="Group" :model-value="data?.group?.name" disabled />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

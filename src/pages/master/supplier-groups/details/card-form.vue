<script setup lang="ts">
import type { IMasterSupplierGroupResponse } from '@/api/master/supplier-groups/find-by-id.api';

defineProps<{
  data?: IMasterSupplierGroupResponse,
}>();
</script>

<template>
  <base-card title="Master Supplier Group">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

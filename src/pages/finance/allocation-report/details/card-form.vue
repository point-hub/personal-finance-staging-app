<script setup lang="ts">
import type { IFinanceAllocationReportResponse } from '@/api/finance/allocation-reports/find-by-id.api';

defineProps<{
  data?: IFinanceAllocationReportResponse,
}>();
</script>

<template>
  <base-card title="Finance Allocation Report">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

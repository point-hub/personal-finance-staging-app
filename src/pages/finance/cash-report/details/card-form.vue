<script setup lang="ts">
import type { IFinanceCashReportResponse } from '@/api/finance/cash-reports/find-by-id.api';

defineProps<{
  data?: IFinanceCashReportResponse,
}>();
</script>

<template>
  <base-card title="Finance Cash Report">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

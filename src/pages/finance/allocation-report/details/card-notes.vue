<script setup lang="ts">
import type { IFinanceAllocationReportResponse } from '@/api/finance/allocation-reports/find-by-id.api';

defineProps<{
  data?: IFinanceAllocationReportResponse,
}>();
</script>

<template>
  <base-card title="Notes">
    <div class="flex flex-col gap-2">
      <base-textarea :min-height="128" :model-value="data?.notes" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

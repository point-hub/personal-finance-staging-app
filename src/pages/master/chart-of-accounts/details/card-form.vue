<script setup lang="ts">
import type { IMasterChartOfAccountResponse } from '@/api/master/chart-of-accounts/find-by-id.api';

defineProps<{
  data?: IMasterChartOfAccountResponse,
}>();
</script>

<template>
  <base-card title="Master Chart of Account">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

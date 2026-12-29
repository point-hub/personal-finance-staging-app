<script setup lang="ts">
import type { IFinanceCashPaymentResponse } from '@/api/finance/cash-payments/find-by-id.api';

defineProps<{
  data?: IFinanceCashPaymentResponse,
}>();
</script>

<template>
  <base-card title="Finance Cash Payment">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Date" :model-value="data?.date" disabled />
      <base-input layout="horizontal" label="Code" :model-value="data?.code" disabled />
      <base-input layout="horizontal" label="Paid To" :model-value="`${data?.contact?.code} - ${data?.contact?.name}`" disabled />
      <base-input layout="horizontal" label="Source Account" :model-value="`${data?.cash_account?.code} - ${data?.cash_account?.name}`" disabled />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

<script setup lang="ts">
import type { IFinanceBankPaymentResponse } from '@/api/finance/bank-payments/find-by-id.api';

defineProps<{
  data?: IFinanceBankPaymentResponse,
}>();
</script>

<template>
  <base-card title="Finance Bank Payment">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Date" :model-value="data?.date" disabled />
      <base-input layout="horizontal" label="Code" :model-value="data?.code" disabled />
      <base-input layout="horizontal" label="Paid To" :model-value="`${data?.contact?.code} - ${data?.contact?.name}`" disabled />
      <base-input layout="horizontal" label="Source Account" :model-value="`${data?.bank_account?.code} - ${data?.bank_account?.name}`" disabled />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

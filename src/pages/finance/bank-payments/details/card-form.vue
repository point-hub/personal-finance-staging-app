<script setup lang="ts">
import type { IFinanceBankPaymentResponse } from '@/api/finance/bank-payments/find-by-id.api';

defineProps<{
  data?: IFinanceBankPaymentResponse,
}>();
</script>

<template>
  <base-card title="Finance Bank Payment">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

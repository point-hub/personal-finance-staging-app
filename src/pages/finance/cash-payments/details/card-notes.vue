<script setup lang="ts">
import type { IFinanceCashPaymentResponse } from '@/api/finance/cash-payments/find-by-id.api';

defineProps<{
  data?: IFinanceCashPaymentResponse,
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

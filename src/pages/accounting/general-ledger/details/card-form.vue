<script setup lang="ts">
import type { IAccountingGeneralLedgerResponse } from '@/api/accounting/general-ledgers/find-by-id.api';

defineProps<{
  data?: IAccountingGeneralLedgerResponse,
}>();
</script>

<template>
  <base-card title="Accounting General Ledger">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

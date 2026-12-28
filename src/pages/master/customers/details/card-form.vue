<script setup lang="ts">
import type { IMasterCustomerResponse } from '@/api/master/customers/find-by-id.api';

defineProps<{
  data?: IMasterCustomerResponse,
}>();
</script>

<template>
  <base-card title="Master Customer">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
      <base-input layout="horizontal" label="Email" readonly :model-value="data?.email" border="full" />
      <base-input layout="horizontal" label="Phone" readonly :model-value="data?.phone" border="full" />
      <base-input layout="horizontal" label="Address" readonly :model-value="data?.address" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

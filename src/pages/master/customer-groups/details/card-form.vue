<script setup lang="ts">
import type { IMasterCustomerGroupResponse } from '@/api/master/customer-groups/find-by-id.api';

defineProps<{
  data?: IMasterCustomerGroupResponse,
}>();
</script>

<template>
  <base-card title="Master Customer Group">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

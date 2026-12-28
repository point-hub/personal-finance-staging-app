<script setup lang="ts">
import type { IMasterCustomerResponse } from '@/api/master/customers/find-by-id.api.ts';

defineProps<{
  data?: IMasterCustomerResponse
  isSaving?: boolean
}>();
</script>

<template>
  <base-card title="Customer Group">
    <div class="flex flex-col gap-4 my-5">
      <base-input layout="horizontal" label="Group" :model-value="data?.group?.name" disabled />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

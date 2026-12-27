<script setup lang="ts">
import type { IMasterCustomerResponse } from '@/api/master/customers/find-by-id.api';

defineProps<{
  data?: IMasterCustomerResponse,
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

<script setup lang="ts">
import type { IMasterAllocationResponse } from '@/api/master/allocations/find-by-id.api';

defineProps<{
  data?: IMasterAllocationResponse,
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

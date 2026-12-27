<script setup lang="ts">
import type { IMasterSupplierResponse } from '@/api/master/suppliers/find-by-id.api';

defineProps<{
  data?: IMasterSupplierResponse,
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

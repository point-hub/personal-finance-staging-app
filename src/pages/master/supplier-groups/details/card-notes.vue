<script setup lang="ts">
import type { IMasterSupplierGroupResponse } from '@/api/master/supplier-groups/find-by-id.api';

defineProps<{
  data?: IMasterSupplierGroupResponse,
}>();
</script>

<template>
  <base-card title="Notes">
    <div class="flex flex-col gap-2">
      <base-textarea :min-height="128" :value="data?.notes" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

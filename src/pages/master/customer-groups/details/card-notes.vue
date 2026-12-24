<script setup lang="ts">
import type { IMasterCustomerGroupResponse } from '@/api/master/customer-groups/find-by-id.api';

defineProps<{
  data?: IMasterCustomerGroupResponse,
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

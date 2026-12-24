<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterAllocationApi } from '@/api/master/allocations/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const masterAllocation = ref();

onMounted(async () => {
  const response = await findMasterAllocationApi(route.params.id as string);

  masterAllocation.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${masterAllocation?.code}`" />
    <card-table />
  </div>
</template>

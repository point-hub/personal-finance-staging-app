<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findFinanceAllocationReportApi } from '@/api/finance/allocation-reports/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const financeAllocationReport = ref();

onMounted(async () => {
  const response = await findFinanceAllocationReportApi(route.params.id as string);

  financeAllocationReport.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${financeAllocationReport?.code}`" />
    <card-table />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findFinanceBankReportApi } from '@/api/finance/bank-reports/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const financeBankReport = ref();

onMounted(async () => {
  const response = await findFinanceBankReportApi(route.params.id as string);

  financeBankReport.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${financeBankReport?.code}`" />
    <card-table />
  </div>
</template>

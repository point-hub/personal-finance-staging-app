<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findFinanceCashReportApi } from '@/api/finance/cash-reports/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const financeCashReport = ref();

onMounted(async () => {
  const response = await findFinanceCashReportApi(route.params.id as string);

  financeCashReport.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${financeCashReport?.code}`" />
    <card-table />
  </div>
</template>

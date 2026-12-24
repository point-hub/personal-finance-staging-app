<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const masterChartOfAccount = ref();

onMounted(async () => {
  const response = await findMasterChartOfAccountApi(route.params.id as string);

  masterChartOfAccount.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${masterChartOfAccount?.code}`" />
    <card-table />
  </div>
</template>

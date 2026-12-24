<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findAccountingGeneralLedgerApi } from '@/api/accounting/general-ledgers/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const accountingGeneralLedger = ref();

onMounted(async () => {
  const response = await findAccountingGeneralLedgerApi(route.params.id as string);

  accountingGeneralLedger.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${accountingGeneralLedger?.code}`" />
    <card-table />
  </div>
</template>

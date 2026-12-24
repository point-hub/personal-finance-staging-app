<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findFinanceCashPaymentApi } from '@/api/finance/cash-payments/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const financeCashPayment = ref();

onMounted(async () => {
  const response = await findFinanceCashPaymentApi(route.params.id as string);

  financeCashPayment.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${financeCashPayment?.code}`" />
    <card-table />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findFinanceBankPaymentApi } from '@/api/finance/bank-payments/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const financeBankPayment = ref();

onMounted(async () => {
  const response = await findFinanceBankPaymentApi(route.params.id as string);

  financeBankPayment.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${financeBankPayment?.code}`" />
    <card-table />
  </div>
</template>

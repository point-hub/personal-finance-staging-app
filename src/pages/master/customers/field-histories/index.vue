<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterCustomerApi } from '@/api/master/customers/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const masterCustomer = ref();

onMounted(async () => {
  const response = await findMasterCustomerApi(route.params.id as string);

  masterCustomer.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${masterCustomer?.code}`" />
    <card-table />
  </div>
</template>

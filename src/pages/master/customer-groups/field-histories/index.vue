<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterCustomerGroupApi } from '@/api/master/customer-groups/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const masterCustomerGroup = ref();

onMounted(async () => {
  const response = await findMasterCustomerGroupApi(route.params.id as string);

  masterCustomerGroup.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${masterCustomerGroup?.code}`" />
    <card-table />
  </div>
</template>

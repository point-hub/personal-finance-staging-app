<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterSupplierApi } from '@/api/master/suppliers/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const masterSupplier = ref();

onMounted(async () => {
  const response = await findMasterSupplierApi(route.params.id as string);

  masterSupplier.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${masterSupplier?.code}`" />
    <card-table />
  </div>
</template>

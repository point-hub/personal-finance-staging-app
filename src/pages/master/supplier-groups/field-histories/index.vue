<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findMasterSupplierGroupApi } from '@/api/master/supplier-groups/find-by-id.api.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const masterSupplierGroup = ref();

onMounted(async () => {
  const response = await findMasterSupplierGroupApi(route.params.id as string);

  masterSupplierGroup.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :identifier="`${masterSupplierGroup?.code}`" />
    <card-table />
  </div>
</template>

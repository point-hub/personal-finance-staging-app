<script setup lang="ts">
import { ref } from 'vue';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const cardTableRef = ref<InstanceType<typeof CardTable> | null>(null);
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs />
    <div class="flex flex-col lg:flex-row gap-2">
      <card-table ref="cardTableRef" />
    </div>
  </div>
</template>

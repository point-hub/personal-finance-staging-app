<script setup lang="ts">
import { ref } from 'vue';

import type { IMasterChartOfAccountData } from '@/api/master/chart-of-accounts/get.api';

import CardGroups from '../components/card-groups.vue';
import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const selectedGroup = ref<IMasterChartOfAccountData>();
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs />
    <div class="flex flex-col lg:flex-row gap-2">
      <div class="lg:w-30% lg:shrink-0">
        <card-groups @select="selectedGroup = $event" />
      </div>
      <div class="flex-1 min-w-0">
        <card-table :group="selectedGroup" />
      </div>
    </div>
  </div>
</template>
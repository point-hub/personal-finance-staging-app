<script setup lang="ts">
import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardGroups from './card-groups.vue';
import CardTable from './card-table.vue';
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs />
    <div class="flex flex-col lg:flex-row gap-2">
      <div class="lg:w-30%">
        <card-groups/>
      </div>
      <div class="flex-1">
        <card-table/>
      </div>
    </div>
  </div>
</template>

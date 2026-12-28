<script setup lang="ts">
import { useRoute } from 'vue-router';

import AppBreadcrumb, { type IBreadcrumb } from '@/components/app-breadcrumb.vue';

const props = defineProps<{
  identifier?: string
}>();

const route = useRoute();

const breadcrumbs: IBreadcrumb[] = [
  { name: 'Home', path: '/' },
  { name: 'Finance', path: '/finance' },
  { name: 'Allocation Reports', path: '/finance/allocation-report' },
  { name: `${props.identifier ?? String(route.params.id)}`, path: `/finance/allocation-report/${route.params.id}` },
  { name: 'Edit' },
];
</script>

<template>
  <app-breadcrumb :breadcrumbs="breadcrumbs" />
</template>

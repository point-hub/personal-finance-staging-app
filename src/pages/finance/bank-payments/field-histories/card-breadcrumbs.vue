<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import AppBreadcrumb, { type IBreadcrumb } from '@/components/app-breadcrumb.vue';

const props = defineProps<{
  identifier?: string
}>();

const route = useRoute();

const breadcrumbs = computed<IBreadcrumb[]>(() => [
  { name: 'Home', path: '/' },
  { name: 'Finance', path: '/finance' },
  { name: 'Bank Payments', path: '/finance/bank-payments' },
  {
    name: props.identifier ?? String(route.params.id),
    path: `/finance/bank-payments/${route.params.id}`,
  },
  {
    name: 'Audits',
    path: `/finance/bank-payments/${route.params.id}/audits`,
  },
  {
    name: String(route.params.field),
  },
]);
</script>

<template>
  <app-breadcrumb :breadcrumbs="breadcrumbs" />
</template>

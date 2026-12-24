<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import AppBreadcrumb, { type IBreadcrumb } from '@/components/app-breadcrumb.vue';

const props = defineProps<{
  role_identifier: string
}>();

const route = useRoute();

const breadcrumbs = computed<IBreadcrumb[]>(() => [
  { name: 'Home', path: '/' },
  { name: 'Administrator', path: '/administrator' },
  { name: 'Roles', path: '/administrator/roles' },
  {
    name: props.role_identifier ?? String(route.params.id),
    path: `/administrator/roles/${route.params.id}`,
  },
  {
    name: 'Audits',
    path: `/administrator/roles/${route.params.id}/audits`,
  },
  {
    name: String(route.params.field),
  },
]);
</script>

<template>
  <app-breadcrumb :breadcrumbs="breadcrumbs" />
</template>

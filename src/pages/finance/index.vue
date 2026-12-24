<script setup lang="ts">
import { onMounted, ref } from 'vue';

import AppMenu, { type IMenu } from '@/components/app-layouts/app-menu.vue';
import { useAuthStore } from '@/stores/auth.store';

const breadcrumbs = [
  {
    name: 'Home',
    path: '/',
  },
  {
    name: 'Finance',
  },
];

const authStore = useAuthStore();
const menus = ref<IMenu[]>([]);

onMounted(() => {
  if (authStore.hasPermissions(['finance:cash-payments:module'])) {
    menus.value.push({ name: 'Cash Payments', path: '/finance/cash-payments', icon: 'i-fa-light:money-check-edit-alt' });
  }
  if (authStore.hasPermissions(['finance:bank-payments:module'])) {
    menus.value.push({ name: 'Bank Payments', path: '/finance/bank-payments', icon: 'i-fa-light:money-check-edit-alt' });
  }
  if (authStore.hasPermissions(['finance:bank-report:module'])) {
    menus.value.push({ name: 'Bank Report', path: '/finance/bank-report', icon: 'i-fa-light:file-chart-line' });
  }
  if (authStore.hasPermissions(['finance:cash-report:module'])) {
    menus.value.push({ name: 'Cash Report', path: '/finance/cash-report', icon: 'i-fa-light:file-chart-line' });
  }
  if (authStore.hasPermissions(['finance:allocation-report:module'])) {
    menus.value.push({ name: 'Allocation Report', path: '/finance/allocation-report', icon: 'i-fa-light:file-chart-line' });
  }
  // make:module menus
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" :menus="menus" />
</template>
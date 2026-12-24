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
    name: 'Master',
  },
];

const authStore = useAuthStore();
const menus = ref<IMenu[]>([]);

onMounted(() => {
  if (authStore.hasPermissions(['master:supplier-groups:module'])) {
    menus.value.push({ name: 'Supplier Groups', path: '/master/supplier-groups', icon: 'i-fa-light:users-class' });
  }
  if (authStore.hasPermissions(['master:suppliers:module'])) {
    menus.value.push({ name: 'Suppliers', path: '/master/suppliers', icon: 'i-fa-light:user-group' });
  }
  if (authStore.hasPermissions(['master:customer-groups:module'])) {
    menus.value.push({ name: 'Customer Groups', path: '/master/customer-groups', icon: 'i-fa-light:users-class' });
  }
  if (authStore.hasPermissions(['master:customers:module'])) {
    menus.value.push({ name: 'Customers', path: '/master/customers', icon: 'i-fa-light:users-crown' });
  }
  if (authStore.hasPermissions(['master:chart-of-accounts:module'])) {
    menus.value.push({ name: 'Chart of Accounts', path: '/master/chart-of-accounts', icon: 'i-fa-light:list-tree' });
  }
  if (authStore.hasPermissions(['master:allocations:module'])) {
    menus.value.push({ name: 'Allocations', path: '/master/allocations', icon: 'i-fa-light:tags' });
  }
  // make:module menus
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" :menus="menus" />
</template>
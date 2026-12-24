<script setup lang="ts">
import { onMounted, ref } from 'vue';

import AppMenu, { type IMenu } from '@/components/app-layouts/app-menu.vue';
import { useAuthStore } from '@/stores/auth.store';

const breadcrumbs = [
  {
    name: 'Home',
    path: '/',
  },
];

const authStore = useAuthStore();
const menus = ref<IMenu[]>([]);

onMounted(() => {
  if (authStore.hasPermissions(['administrator:module'])) { menus.value.push({ name: 'Administrator', path: '/administrator', icon: 'i-fa-light:folder-gear' }); }
  if (authStore.hasPermissions(['master:module'])) { menus.value.push({ name: 'Master', path: '/master', icon: 'i-fa-light:address-card' }); }
  if (authStore.hasPermissions(['finance:module'])) { menus.value.push({ name: 'Finance', path: '/finance', icon: 'i-fa-light:money-check-dollar-pen' }); }
  if (authStore.hasPermissions(['accounting:module'])) { menus.value.push({ name: 'Accounting', path: '/accounting', icon: 'i-fa-light:balance-scale' }); }
  // make:module home
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" :menus="menus" />
</template>

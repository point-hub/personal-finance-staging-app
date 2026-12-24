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
    name: 'Administrator',
  },
];

const authStore = useAuthStore();
const menus = ref<IMenu[]>([]);

onMounted(() => {
  if (authStore.hasPermissions(['users:module'])) {
    menus.value.push({ name: 'Users', path: '/administrator/users', icon: 'i-fa-solid:address-card' });
  }
  if (authStore.hasPermissions(['roles:module'])) {
    menus.value.push({ name: 'Roles', path: '/administrator/roles', icon: 'i-fa-solid:user-gear' });
  }
  if (authStore.hasPermissions(['audit-logs:module'])) {
    menus.value.push({ name: 'Audit Logs', path: '/administrator/audit-logs', icon: 'i-fa-solid:file-magnifying-glass' });
  }
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" :menus="menus" />
</template>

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
    name: 'Accounting',
  },
];

const authStore = useAuthStore();
const menus = ref<IMenu[]>([]);

onMounted(() => {
  if (authStore.hasPermissions(['accounting:general-ledger:module'])) {
    menus.value.push({ name: 'General Ledger', path: '/accounting/general-ledger', icon: 'i-fa-light:notebook' });
  }
  if (authStore.hasPermissions(['accounting:journals:module'])) {
    menus.value.push({ name: 'Journals', path: '/accounting/journals', icon: 'i-fa-solid:books' });
  }
  // make:module menus
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" :menus="menus" />
</template>
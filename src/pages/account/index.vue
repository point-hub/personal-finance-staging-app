<script setup lang="ts">
import { onMounted, ref } from 'vue';

import AppMenu, { type IMenu } from '@/components/app-layouts/app-menu.vue';

const breadcrumbs = [
  { name: 'Home', path: '/' },
  { name: 'Account' },
];


const menus = ref<IMenu[]>([]);

onMounted(() => {
  menus.value.push({ name: 'Profile', path: '/account/profile', icon: 'i-fa-solid:address-card' });
  menus.value.push({ name: 'Email', path: '/account/email', icon: 'i-fa-solid:at' });
  menus.value.push({ name: 'Username', path: '/account/username', icon: 'i-fa-solid:pen-field' });
  menus.value.push({ name: 'Password', path: '/account/password', icon: 'i-fa-solid:lock' });
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" :menus="menus" />
</template>

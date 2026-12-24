<script setup lang="ts">
import {
  type IAppMenu,
  useDarkMode,
  useMobileBreakpoint,
  useSidebar,
  useSidebarMenuStore,
  useSidebarStore,
} from '@point-hub/papp';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import AppHeaderMenu from '@/components/app-layouts/app-header-menu.vue';
import AppHeaderNotifications from '@/components/app-layouts/app-header-notifications.vue';
import { useAblyChannel } from '@/composables/use-ably-channel';
import { usePresence } from '@/composables/use-presence';
import { useAuthStore } from '@/stores/auth.store';

import { version } from '../../package.json';

usePresence();

const route = useRoute();
const router = useRouter();

useSidebar();

const mobileBreakpoint = useMobileBreakpoint();
const sidebarStore = useSidebarStore();
const sidebarMenuStore = useSidebarMenuStore();
const { isDarkMode, toggleDarkMode } = useDarkMode();
const authStore = useAuthStore();

const { subscribe } = useAblyChannel(`notifications:${authStore.authUser?._id}`);
const isHeaderMenuOpen = ref(false);

// Sidebar
const appMenu = ref<IAppMenu[]>([
  {
    name: 'Application Name',
    path: '/',
    icon: 'https://assets.pointhub.net/assets/images/logo/primary/icon-rounded.png',
    menu: [
      {
        name: 'Home',
        path: '/home',
      },
    ],
  },
]);

const appList = ref<IAppMenu[]>([
  {
    name: 'Application Name',
    path: 'https://www.example.com',
  },
]);
sidebarMenuStore.setAppMenu(appMenu.value, appList.value);

// Header
const account = ref({
  organization: 'Acme Corp',
  username: authStore.authUser?.username,
  avatar: 'https://placehold.co/150',
});

const organizations = ref([
  {
    name: 'Acme Corp',
    link: '?org=abc',
  },
]);

const onSignout = async () => {
  await authStore.signout();
  await router.push('/signin');
};

onMounted(() => {
  subscribe();
  sidebarMenuStore.onChooseApp(route.path);

  if (authStore.hasPermission('administrator:module')) {
    const administratorMenu = {
      name: 'Administrator',
      submenu: [] as Array<{ name: string; path: string }>,
    };

    if (authStore.hasPermission('users:module')) { administratorMenu.submenu?.push({ name: 'Users', path: '/administrator/users' }); }
    if (authStore.hasPermission('roles:module')) { administratorMenu.submenu?.push({ name: 'Roles', path: '/administrator/roles' }); }
    if (authStore.hasPermission('audit-logs:module')) { administratorMenu.submenu?.push({ name: 'Audit Logs', path: '/administrator/audit-logs' }); }
    // make:module sidebar:administrator
    appMenu.value[0]?.menu?.push(administratorMenu);
  }

  if (authStore.hasPermission('master:module')) {
    const masterMenu = {
      name: 'Master',
      submenu: [] as Array<{ name: string; path: string }>,
    };
    if (authStore.hasPermission('master:supplier-groups:module')) { masterMenu.submenu?.push({ name: 'Supplier Groups', path: '/master/supplier-groups' }); }
    if (authStore.hasPermission('master:suppliers:module')) { masterMenu.submenu?.push({ name: 'Suppliers', path: '/master/suppliers' }); }
    if (authStore.hasPermission('master:customer-groups:module')) { masterMenu.submenu?.push({ name: 'Customer Groups', path: '/master/customer-groups' }); }
    if (authStore.hasPermission('master:customers:module')) { masterMenu.submenu?.push({ name: 'Customers', path: '/master/customers' }); }
    if (authStore.hasPermission('master:chart-of-accounts:module')) { masterMenu.submenu?.push({ name: 'Chart of Accounts', path: '/master/chart-of-accounts' }); }
    if (authStore.hasPermission('master:allocations:module')) { masterMenu.submenu?.push({ name: 'Allocations', path: '/master/allocations' }); }
    // make:module sidebar:master
    appMenu.value[0]?.menu?.push(masterMenu);
  }

  if (authStore.hasPermission('finance:module')) {
    const financeMenu = {
      name: 'Finance',
      submenu: [] as Array<{ name: string; path: string }>,
    };
    if (authStore.hasPermission('finance:cash-payments:module')) { financeMenu.submenu?.push({ name: 'Cash Payments', path: '/finance/cash-payments' }); }
    if (authStore.hasPermission('finance:bank-payments:module')) { financeMenu.submenu?.push({ name: 'Bank Payments', path: '/finance/bank-payments' }); }
    if (authStore.hasPermission('finance:bank-report:module')) { financeMenu.submenu?.push({ name: 'Bank Report', path: '/finance/bank-report' }); }
    if (authStore.hasPermission('finance:cash-report:module')) { financeMenu.submenu?.push({ name: 'Cash Report', path: '/finance/cash-report' }); }
    if (authStore.hasPermission('finance:allocation-report:module')) { financeMenu.submenu?.push({ name: 'Allocation Report', path: '/finance/allocation-report' }); }
    // make:module sidebar:finance
    appMenu.value[0]?.menu?.push(financeMenu);
  }
  if (authStore.hasPermission('accounting:module')) {
    const accountingMenu = {
      name: 'Accounting',
      submenu: [] as Array<{ name: string; path: string }>,
    };
    if (authStore.hasPermission('accounting:general-ledger:module')) { accountingMenu.submenu?.push({ name: 'General Ledger', path: '/accounting/general-ledger' }); }
    // make:module sidebar:accounting
    appMenu.value[0]?.menu?.push(accountingMenu);
  }
  // make:module sidebar
});
</script>

<template>
  <div class="app-layout">
    <!-- Header -->
    <app-header>
      <template #left-header>
        <header-sidebar-button
          :on-toggle-sidebar="sidebarStore.toggleSidebar"
          v-model:is-sidebar-open="sidebarStore.isSidebarOpen"
        />
      </template>
      <template #right-header>
        <app-header-notifications />
        <base-divider class="h-10" orientation="horizontal" />
        <app-header-menu v-model:is-open="isHeaderMenuOpen" :organization="account.organization" :username="account.username" :avatar="account.avatar">
          <header-menu-link label="My Account" icon="i-ph-duotone:user-circle-gear" path="/account" @click="() => isHeaderMenuOpen = false" />
          <header-menu-switch-organization :organizations="organizations" />
          <header-menu-dark-mode :on-toggle-dark-mode="toggleDarkMode" v-model:is-dark-mode="isDarkMode" />
          <base-divider orientation="vertical" class="my-2!" />
          <header-menu-signout :on-signout="onSignout" />
        </app-header-menu>
      </template>
    </app-header>

    <!-- Sidebar -->
    <app-sidebar
      :title="sidebarMenuStore.choosenAppTitle"
      :apps="sidebarMenuStore.appMenu"
      :menus="sidebarMenuStore.appMenu[sidebarMenuStore.choosenAppIndex]?.menu ?? []"
      :is-sidebar-open="sidebarStore.isSidebarOpen"
      :is-mobile="mobileBreakpoint.isMobile()"
      @choose="sidebarMenuStore.onChooseApp"
    />

    <!-- Main Container -->
    <div class="main-container">
      <!-- Main Content -->
      <main class="main-content">
        <router-view />
      </main>

      <!-- Footer -->
      <app-footer :version="version" :year="2025" />
    </div>
  </div>
</template>

<style scoped lang="postcss">
.app-layout {
  @apply h-100vh w-full flex grow;
}

.main-container {
  @apply flex flex-col py-4 space-y-8 w-full transition-all duration-300;
}

.is-sidebar-open .main-container {
  @apply lg:w-[calc(100%-(var(--sidebar-panel-width)+var(--sidebar-menu-width)))] lg:ml-[calc(var(--sidebar-panel-width)+var(--sidebar-menu-width))];
}

.main-content {
  @apply mt-[60px] px-4 flex-1;
}

.main-content-header {
  @apply flex space-x-4 py-2 overflow-x-hidden;
}

.main-content-body {
  @apply flex flex-col space-y-5;
}
</style>

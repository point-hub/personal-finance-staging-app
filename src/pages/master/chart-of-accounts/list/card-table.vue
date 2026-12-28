<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getMasterChartOfAccountsApi, type IMasterChartOfAccountData } from '@/api/master/chart-of-accounts/get.api';
import ChooseBoolean from '@/components/choose-boolean.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import { MASTER_CHART_OF_ACCOUNTS_MODULE } from '../constants';

const props = defineProps<{ group?: IMasterChartOfAccountData }>();

/**
 * Setup table columns and visibility state using the useTableSetting composable.
 */
const {
  isOpen,
  open,
  close,
  columns,
  visibleColumns,
  countVisibleColumns,
  pageSize,
  pageSizeOptions,
  resetTableSetting,
  loadSetting,
} = useTableSetting({
  settingKey: MASTER_CHART_OF_ACCOUNTS_MODULE.SETTING_KEY.LIST_TABLE,
  columns: {
    code: { label: 'Code', isVisible: true, isSelectable: false },
    name: { label: 'Name', isVisible: true, isSelectable: false },
    normal_balance: { label: 'Normal Balance', isVisible: false, isSelectable: true },
    account_role: { label: 'Account Role', isVisible: false, isSelectable: true },
    subledger: { label: 'Subledger', isVisible: false, isSelectable: true },
    notes: { label: 'Notes', isVisible: false, isSelectable: true },
    approval_status: { label: 'Approval Status', isVisible: false, isSelectable: true },
    is_archived: { label: 'Archived', isVisible: false, isSelectable: true },
  },
});

/**
 * Setup filtering, sorting, and pagination state using the useTableFilter composable.
 */
const {
  filter,
  search,
  resetFilter,
  sort,
  sortObjectToString,
  toggleSort,
  pagination,
  resetPagination,
} = useTableFilter({
  initialFilter: {
    is_archived: 'false',
    is_postable: 'true',
    parent_id: '',
    ancestors: '',
    normal_balance: '',
    account_role: '',
    subledger: '',
    approval_status: '',
  },
  initialSearch: {
    all: '',
    code: '',
    name: '',
    notes: '',
  },
  initialSortKeys: {
    code: 1,
    name: 0,
    normal_balance: 0,
    account_role: 0,
    subledger: 0,
    approval_status: 0,
    notes: 0,
    is_archived: 0,
  },
});

watch(() => props.group?._id, async () => {
  filter.ancestors = props.group?._id ?? '';
});

/**
 * Utilities for updating query parameters in the URL.
 */
const { updateQueryParams, applyQueryParams } = useQueryParams();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

/**
 * Reactive references
 */
const chartOfAccounts = ref<IMasterChartOfAccountData[]>();
const isInitialSetup = ref(true);
const isLoading = ref(false);

/**
 * References for dynamic UI components like row menus.
 */
const rowMenuRef = ref();

/**
 * Function triggered when pagination page changes.
 * Fetches new data for the updated page and updates query params.
 */
const onPageUpdate = async () => {
  if (!isInitialSetup.value) {
    await getMasterChartOfAccounts(pagination.page);
    await updateQueryParams({ 'page': pagination.page.toString() });
  }
};

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getMasterChartOfAccounts();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page number to fetch (default 1)
 */
const getMasterChartOfAccounts = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getMasterChartOfAccountsApi({
      filter,
      search,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    chartOfAccounts.value = response.data;
    Object.assign(pagination, response.pagination);
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  } finally {
    isLoading.value = false;
  }
};

/**
 * Handler to reset all filters, sorting, pagination, and table settings.
 * Clears URL query parameters and fetches default data.
 */
const onResetFilter = async () => {
  isInitialSetup.value = true;

  // Clear all query params from URL
  await router.push({ query: undefined });

  // Reset pagination, table settings, filter, and sort states
  resetPagination(pageSize.value.size);
  resetTableSetting();
  resetFilter();

  // Fetch data without any filters applied
  await getMasterChartOfAccounts();

  setTimeout(() => { isInitialSetup.value = false; }, 1000);
};

/**
 * Lifecycle hook: runs when component is mounted.
 * Applies query params to state and fetches initial data.
 */
onMounted(async () => {
  isInitialSetup.value = true;

  // Load saved table preferences from the API.
  await loadSetting().catch(() => {});

  // Set initial page size from table setting
  pagination.page_size = pageSize.value.size;

  // Apply query params from route to filter, sort, pagination, columns
  applyQueryParams({
    query: route.query,
    filter,
    search,
    sort,
    pagination,
    pageSize,
    pageSizeOptions,
    columns,
  });

  // Fetch initial data
  await getMasterChartOfAccounts(pagination.page);

  setTimeout(() => { isInitialSetup.value = false; }, 1000);
});

/**
 * Watcher for filter changes with debounce to reduce API calls.
 * Resets page to 1 and fetches data on filter change.
 * Skips if flagged to prevent API calls on initial setup or manual resets.
 */
watchDebounced([filter, search], async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ filter, search });
    await resetPageAndFetch();
  }
}, { debounce: 500, maxWait: 1000 });

/**
 * Watcher for page size changes.
 * Updates pagination and query params, then fetches data.
 */
watch(pageSize, async () => {
  if (!isInitialSetup.value) {
    pagination.page_size = pageSize.value.size;
    await updateQueryParams({ 'page-size': pagination.page_size.toString() });
    await resetPageAndFetch();
  }
});

/**
 * Watcher for visible columns changes.
 * Updates query params to reflect visible columns.
 */
watch(visibleColumns, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ 'columns': visibleColumns.value });
  }
});

/**
 * Watcher for sort state changes.
 * Updates query params and fetches data accordingly.
 */
watch(sort, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ sort: sortObjectToString(sort) });
    await resetPageAndFetch();
  }
});
</script>

<template>
  <base-card title="Master Chart of Accounts">
    <div class="flex flex-col flex-col-reverse lg:flex-row gap-2 items-end lg:items-center justify-between mb-8">
      <div class="flex-1 w-full">
        <base-input v-model="search.all" placeholder="Search..." border="full" :readonly="isLoading">
          <template #prefix>
            <base-icon icon="i-fa-solid:magnifying-glass" />
          </template>
        </base-input>
      </div>
      <div class="flex gap-1">
        <router-link v-if="props.group?.parent_id && authStore.hasPermission('master:chart-of-accounts:create')" :to="{
          path: '/master/chart-of-accounts/create',
          query: props.group?._id ? { parent_id: props.group._id } : {},
        }">
          <base-button color="primary" shape="sharp" class="font-bold">
            <base-icon class="i-lucide:square-plus" /> CREATE
          </base-button>
        </router-link>
        <base-button color="info" @click="open()" :disabled="isLoading" class="font-bold">
          <base-icon class="i-ph-bold:sliders-horizontal" />
        </base-button>
      </div>
    </div>

    <div class="flex flex-col gap-4">
      <base-table>
        <thead>
          <tr>
            <th class="w-1"></th>
            <!-- Render visible column headers with sortable buttons -->
            <template v-for="(column, key) in columns">
              <th :key="key" v-if="columns[key]?.isVisible">
                <div class="flex items-center gap-2 whitespace-nowrap">
                  <base-button size="xs" class="p-0!" @click="toggleSort(key)">
                    <base-icon v-if="sort[key] === 0" icon="i-fa-solid:bars" class="h-3 w-3" />
                    <base-icon v-if="sort[key] === 1" icon="i-ph-bold:sort-ascending" />
                    <base-icon v-if="sort[key] === -1" icon="i-ph-bold:sort-descending" />
                  </base-button>
                  <span>{{ column.label }}</span>
                </div>
              </th>
            </template>
          </tr>

          <tr class="bg-slate-100 dark:bg-slate-700">
            <th class="w-1"></th>

            <!-- Render filter inputs for visible columns -->
            <th v-if="columns['code']?.isVisible">
              <base-input v-model="search.code" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['name']?.isVisible">
              <base-input v-model="search.name" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['normal_balance']?.isVisible">
              <base-input v-model="search.normal_balance" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['account_role']?.isVisible">
              <base-input v-model="search.account_role" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['subledger']?.isVisible">
              <base-input v-model="search.subledger" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['notes']?.isVisible">
              <base-input v-model="search.notes" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['approval_status']?.isVisible">
              <choose-boolean
                title="Approval Status"
                v-model="filter.approval_status"
                placeholder="Search..."
                border="none"
                paddingless
              />
            </th>
            <th v-if="columns['is_archived']?.isVisible">
              <choose-boolean
                title="Is Archived"
                v-model="filter.is_archived"
                placeholder="Search..."
                border="none"
                paddingless
              />
            </th>
          </tr>
        </thead>

        <tbody>
          <!-- Loading state with loader spanning all columns -->
          <tr v-if="isLoading">
            <td :colspan="countVisibleColumns + 1">
              <p class="w-full h-32 flex items-center justify-center gap-2 text-center text-xl">
                <base-loader type="classic" sample="2" />
              </p>
            </td>
          </tr>

          <!-- Show data not found message if result is empty -->
          <tr v-if="!isLoading && chartOfAccounts?.length === 0 && route.query">
            <td :colspan="countVisibleColumns + 1">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <!-- Render rows of masterChartOfAccount data when available -->
          <template v-if="!isLoading && chartOfAccounts && chartOfAccounts.length > 0">
            <tr v-for="(masterChartOfAccount, index) in chartOfAccounts" :key="index">
              <td>
                <!-- Row action menu -->
                <base-popover placement="bottom" ref="rowMenuRef">
                  <base-button @click="rowMenuRef[index].toggle()">
                    <base-icon class="text-md!" icon="i-fa-solid:ellipsis-vertical" />
                  </base-button>
                  <template #content>
                    <base-card class="p-0! gap-0! -mt-2" shadow>
                      <div class="flex flex-col">
                        <router-link :to="`/master/chart-of-accounts/${masterChartOfAccount._id}`">
                          <base-button variant="text" color="info" class="w-full py-1! px-3! m-0! flex gap-2! items-center justify-start text-left!">
                            <base-icon icon="i-fa-light:book-open-cover" />
                            <p class="flex-1">View</p>
                          </base-button>
                        </router-link>
                        <base-divider orientation="vertical" class="my-0!" />
                        <router-link v-if="authStore.hasPermission('master:chart-of-accounts:update')" :to="`/master/chart-of-accounts/${masterChartOfAccount._id}/edit`">
                          <base-button variant="text" color="info" class="w-full py-1! px-3! m-0! flex gap-2! items-center justify-start text-left!">
                            <base-icon icon="i-fa-light:file-pen" />
                            <p class="flex-1">Edit</p>
                          </base-button>
                        </router-link>
                      </div>
                    </base-card>
                  </template>
                </base-popover>
              </td>

              <!-- MasterChartOfAccounts fields rendered conditionally based on column visibility -->
              <td v-if="columns['code']?.isVisible">
                <router-link :to="`/master/chart-of-accounts/${masterChartOfAccount._id}`" class="text-blue">{{ masterChartOfAccount.code }}</router-link>
              </td>
              <td v-if="columns['name']?.isVisible">{{ masterChartOfAccount.name }}</td>
              <td v-if="columns['normal_balance']?.isVisible">{{ masterChartOfAccount.normal_balance }}</td>
              <td v-if="columns['account_role']?.isVisible">{{ masterChartOfAccount.account_role }}</td>
              <td v-if="columns['subledger']?.isVisible">{{ masterChartOfAccount.subledger }}</td>
              <td v-if="columns['notes']?.isVisible">{{ masterChartOfAccount.notes }}</td>
              <td v-if="columns['approval_status']?.isVisible">{{ masterChartOfAccount.approval_status }}</td>
              <td v-if="columns['is_archived']?.isVisible">
                <base-badge v-if="masterChartOfAccount.is_archived" variant="filled" color="danger" class="font-bold">
                  <base-icon icon="i-fa-solid:box-archive" /> ARCHIVED
                </base-badge>
                <base-badge v-else variant="filled" color="success" class="font-bold">
                  <base-icon icon="i-fa-solid:box-check" /> ACTIVE
                </base-badge>
              </td>
            </tr>
          </template>
        </tbody>
      </base-table>

      <!-- Pagination component with two-way binding to pagination.page -->
      <base-pagination
        v-if="!isLoading"
        v-model="pagination.page"
        :page-size="pagination.page_size"
        :total-document="pagination.total_document"
        @update:model-value="onPageUpdate()"
      />
    </div>
  </base-card>

  <!-- Table Setting modal -->
  <table-setting-modal
    :is-open="isOpen"
    :columns="columns"
    :page-size="pageSize"
    :page-size-options="pageSizeOptions"
    @update:close="close"
    @update:pageSize="val => { pageSize = val }"
  />
</template>

<style scoped lang="postcss"></style>

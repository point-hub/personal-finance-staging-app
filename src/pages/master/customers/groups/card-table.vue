<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { deleteMasterCustomerGroupApi } from '@/api/master/customer-groups/delete.api';
import { getMasterCustomerGroupsApi, type IMasterCustomerGroupData } from '@/api/master/customer-groups/get.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import CreateMasterCustomerGroupModal from '../components/create-master-customer-group-modal.vue';
import EditMasterCustomerGroupModal from '../components/edit-master-customer-group-modal.vue';
import { MASTER_CUSTOMERS_MODULE } from '../constants.ts';

/**
 * Setup table columns and visibility state using the useTableSetting composable.
 */
const {
  isOpen,
  close,
  columns,
  visibleColumns,
  countVisibleColumns,
  pageSize,
  pageSizeOptions,
  resetTableSetting,
  loadSetting,
} = useTableSetting({
  settingKey: MASTER_CUSTOMERS_MODULE.SETTING_KEY.LIST_TABLE,
  columns: {
    name: { label: 'Name', isVisible: true, isSelectable: true },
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
  },
  initialSearch: {
    all: '',
    notes: '',
  },
  initialSortKeys: {
    name: 0,
  },
});

/**
 * Utilities for updating query parameters in the URL.
 */
const { updateQueryParams, applyQueryParams } = useQueryParams();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const deleteModalRef = ref();
const createModalRef = ref<InstanceType<typeof CreateMasterCustomerGroupModal>>();
const editModalRef = ref<InstanceType<typeof EditMasterCustomerGroupModal>>();

/**
 * Reactive references
 */
const masterCustomerGroups = ref<IMasterCustomerGroupData[]>();
const isInitialSetup = ref(true);
const isLoading = ref(false);

/**
 * Function triggered when pagination page changes.
 * Fetches new data for the updated page and updates query params.
 */
const onPageUpdate = async () => {
  if (!isInitialSetup.value) {
    await getMasterCustomers(pagination.page);
    await updateQueryParams({ 'page': pagination.page.toString() });
  }
};

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getMasterCustomers();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page number to fetch (default 1)
 */
const getMasterCustomers = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getMasterCustomerGroupsApi({
      filter,
      search,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    masterCustomerGroups.value = response.data;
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
  await getMasterCustomers();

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
  await getMasterCustomers(pagination.page);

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

const onCreateModal = () => createModalRef.value?.open();

const onEditModal = (group: IMasterCustomerGroupData) =>
  editModalRef.value?.open(group);

const onUpdated = () => getMasterCustomers(pagination.page);

/**
 * Opens the delete confirmation modal for the current masterCustomerGroup.
 */
const onDeleteModal = (_id: string, label: string) => {
  deleteModalRef.value.toggleModal({ _id, label });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  resetPageAndFetch();
};

defineExpose({
  resetPageAndFetch,
});
</script>

<template>
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Master Customer Group"
    :api="deleteMasterCustomerGroupApi"
    @done="onDeleted"
  />

  <create-master-customer-group-modal ref="createModalRef" @done="resetPageAndFetch" />
  <edit-master-customer-group-modal ref="editModalRef" @done="onUpdated" />

  <base-card title="Master Customer Groups">
    <div class="flex flex-col flex-col-reverse lg:flex-row gap-2 items-end lg:items-center justify-between mb-8">
      <div class="flex-1 w-full">
        <base-input v-model="search.all" placeholder="Search..." border="full" :readonly="isLoading">
          <template #prefix>
            <base-icon icon="i-fa-solid:magnifying-glass" />
          </template>
        </base-input>
      </div>
      <div class="flex gap-1">
        <base-button @click="onCreateModal" color="primary" shape="sharp" class="font-bold">
          <base-icon class="i-lucide:square-plus" /> CREATE
        </base-button>
      </div>
    </div>
    <div class="flex flex-col gap-4">
      <base-table>
        <thead>
          <tr>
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
            <th class="w-1"></th>
          </tr>

          <tr class="bg-slate-100 dark:bg-slate-700">
            <!-- Render filter inputs for visible columns -->
            <th v-if="columns['name']?.isVisible">
              <base-input v-model="search.name" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th class="w-1"></th>
          </tr>
        </thead>

        <tbody>
          <!-- Show data not found message if result is empty -->
          <tr v-if="masterCustomerGroups?.length === 0 && route.query">
            <td :colspan="countVisibleColumns + 1">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <!-- Render rows of masterCustomerGroup data when available -->
          <tr v-for="(masterCustomerGroup, index) in masterCustomerGroups" :key="index" class="group">
            <!-- MasterCustomers fields rendered conditionally based on column visibility -->
            <td v-if="columns['name']?.isVisible">{{ masterCustomerGroup.name }}</td>
            <td class="flex">
              <base-button v-if="authStore.hasPermission('master:customers:update')" @click="onEditModal(masterCustomerGroup)" class="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                <base-icon class="text-sm!" icon="i-fa-solid:pencil-line"/>
              </base-button>
              <base-button v-if="authStore.hasPermission('master:customers:delete')" @click="onDeleteModal(masterCustomerGroup._id, masterCustomerGroup.name)" class="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                <base-icon class="text-sm!" icon="i-fa-solid:trash"/>
              </base-button>
            </td>
          </tr>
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

<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getFinanceAllocationReportsApi } from '@/api/finance/allocation-report/get.api';
import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import ChooseBoolean from '@/components/choose-boolean.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import { FINANCE_BANK_REPORT_MODULE } from '../constants';

/** One row of the bank report. */
interface IBankReportRow {
  _id: string
  date: string
  form: { number: string }
  cash_account: { code: string, name: string }
  chart_of_account: { code: string, name: string }
  description: string
  in: number
  out: number
  reconcile: boolean
}

/** Set to `false` once the API returns real data. */
const USE_EXAMPLE_DATA = true;

const exampleData: IBankReportRow[] = [
  { _id: '1', date: '2026-12-01', form: { number: 'FIN/BANK/IN/1' }, cash_account: { code: '11103', name: 'Bank BCA' }, chart_of_account: { code: '41101', name: 'Sales' }, description: 'Bank sales', in: 2500000, out: 0, reconcile: false },
  { _id: '2', date: '2026-12-03', form: { number: 'FIN/BANK/OUT/1' }, cash_account: { code: '11103', name: 'Bank BCA' }, chart_of_account: { code: '52102', name: 'Office Electricity Expense' }, description: 'Office electricity bill', in: 0, out: 750000, reconcile: false },
  { _id: '3', date: '2026-12-10', form: { number: 'FIN/BANK/IN/2' }, cash_account: { code: '11103', name: 'Bank BCA' }, chart_of_account: { code: '41101', name: 'Sales' }, description: 'Customer invoice payment', in: 12000000, out: 0, reconcile: false },
  { _id: '4', date: '2026-12-15', form: { number: 'FIN/BANK/OUT/2' }, cash_account: { code: '11103', name: 'Bank BCA' }, chart_of_account: { code: '52107', name: 'Rent Expense' }, description: 'Office rent for December', in: 0, out: 5000000, reconcile: false },
  { _id: '5', date: '2026-12-20', form: { number: 'FIN/BANK/OUT/3' }, cash_account: { code: '11103', name: 'Bank BCA' }, chart_of_account: { code: '53102', name: 'Advertising Expense' }, description: 'Year-end promotion', in: 0, out: 1250000, reconcile: false },
];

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
  settingKey: FINANCE_BANK_REPORT_MODULE.SETTING_KEY.LIST_TABLE,
  columns: {
    date: { label: 'Date', isVisible: true, isSelectable: false },
    form: { label: 'Form', isVisible: true, isSelectable: false },
    cash_account: { label: 'Bank Account', isVisible: true, isSelectable: true },
    chart_of_account: { label: 'Account', isVisible: true, isSelectable: true },
    description: { label: 'Description', isVisible: true, isSelectable: true },
    in: { label: 'Received', isVisible: true, isSelectable: true },
    out: { label: 'Disbursed', isVisible: true, isSelectable: true },
    balance: { label: 'Balance', isVisible: true, isSelectable: true },
    reconcile: { label: 'Reconcile', isVisible: true, isSelectable: true },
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
    date_from: '',
    date_to: '',
    reconcile: '',
  },
  initialSearch: {
    all: '',
    form: '',
    cash_account: '',
    chart_of_account: '',
    description: '',
  },
  initialSortKeys: {
    date: 1,
    form: 0,
    cash_account: 0,
    chart_of_account: 0,
    description: 0,
    in: 0,
    out: 0,
    balance: 0,
    reconcile: 0,
  },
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
const bankReports = ref<IBankReportRow[]>();
const isInitialSetup = ref(true);
const isLoading = ref(false);

/**
 * References for dynamic UI components like row menus.
 */
const rowMenuRef = ref();

const formatDate = (date: string) => new Date(date).toLocaleDateString('id-ID');
const formatAmount = (amount: number) => amount.toLocaleString('id-ID');

const totalIn = computed(() => (bankReports.value ?? []).reduce((sum, row) => sum + row.in, 0));
const totalOut = computed(() => (bankReports.value ?? []).reduce((sum, row) => sum + row.out, 0));

/** Running balance per row ID, always calculated from the oldest row. */
const balances = computed(() => {
  let balance = 0;
  const oldestFirst = [...(bankReports.value ?? [])].sort((a, b) => a.date.localeCompare(b.date));

  return new Map(oldestFirst.map((row) => [row._id, (balance += row.in - row.out)]));
});

/** Columns to the left of Received, including the row menu column. */
const labelColspan = computed(() =>
  1 + (['date', 'form', 'cash_account', 'chart_of_account', 'description'] as const).filter((key) => columns[key]?.isVisible).length,
);
const amountColspan = computed(() =>
  (['in', 'out'] as const).filter((key) => columns[key]?.isVisible).length,
);

/**
 * Function triggered when pagination page changes.
 * Fetches new data for the updated page and updates query params.
 */
const onPageUpdate = async () => {
  if (!isInitialSetup.value) {
    await getFinanceAllocationReports(pagination.page);
    await updateQueryParams({ 'page': pagination.page.toString() });
  }
};

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getFinanceAllocationReports();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page number to fetch (default 1)
 */
const getFinanceAllocationReports = async (page = 1) => {
  if (USE_EXAMPLE_DATA) {
    bankReports.value = exampleData;
    pagination.total_document = exampleData.length;
    return;
  }

  try {
    isLoading.value = true;
    const response = await getFinanceAllocationReportsApi({
      filter,
      search,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    bankReports.value = response.data as unknown as IBankReportRow[];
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
  await getFinanceAllocationReports();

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
  await getFinanceAllocationReports(pagination.page);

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
  <base-card title="Finance Bank Report">
    <div class="flex flex-col-reverse lg:flex-row gap-2 items-end lg:items-center justify-between mb-8">
      <div class="flex-1 w-full">
        <base-input v-model="filter.all" placeholder="Search..." border="full" :readonly="isLoading">
          <template #prefix>
            <base-icon icon="i-fa-solid:magnifying-glass" />
          </template>
        </base-input>
      </div>
      <div class="flex gap-1">
        <router-link to="/finance/allocation-report/create">
          <base-button color="primary" shape="sharp" class="font-bold">
            <base-icon class="i-lucide:file" /> EXPORT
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
                  <base-button v-if="key !== 'balance'" size="xs" class="p-0!" @click="toggleSort(key)">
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

            <!-- Filter cells follow the same order as the columns -->
            <th v-if="columns['date']?.isVisible">
              <base-date-range-picker
                v-model:date_from="filter.date_from"
                v-model:date_to="filter.date_to"
                placeholder="Search..."
                :readonly="isLoading"
                border="none"
                paddingless
              />
            </th>
            <th v-if="columns['form']?.isVisible">
              <base-input v-model="search.form" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['cash_account']?.isVisible">
              <base-input v-model="search.cash_account" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['chart_of_account']?.isVisible">
              <base-input v-model="search.chart_of_account" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['description']?.isVisible">
              <base-input v-model="search.description" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['in']?.isVisible"></th>
            <th v-if="columns['out']?.isVisible"></th>
            <th v-if="columns['balance']?.isVisible"></th>
            <th v-if="columns['reconcile']?.isVisible">
              <choose-boolean title="Reconcile" v-model="filter.reconcile" placeholder="Search..." border="none" paddingless />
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
          <tr v-if="!isLoading && bankReports?.length === 0">
            <td :colspan="countVisibleColumns + 1">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <!-- Render report rows -->
          <template v-if="!isLoading && bankReports && bankReports.length > 0">
            <tr v-for="(report, index) in bankReports" :key="report._id">
              <td>
                <!-- Row action menu -->
                <base-popover placement="bottom" ref="rowMenuRef">
                  <base-button @click="rowMenuRef[index].toggle()">
                    <base-icon class="text-md!" icon="i-fa-solid:ellipsis-vertical" />
                  </base-button>
                  <template #content>
                    <base-card class="p-0! gap-0! -mt-2" shadow>
                      <div class="flex flex-col">
                        <router-link :to="`/finance/allocation-report/${report._id}`">
                          <base-button variant="text" color="info" class="w-full py-1! px-3! m-0! flex gap-2! items-center justify-start text-left!">
                            <base-icon icon="i-fa-light:book-open-cover" />
                            <p class="flex-1">View</p>
                          </base-button>
                        </router-link>
                        <base-divider orientation="vertical" class="my-0!" />
                        <router-link v-if="authStore.hasPermission('finance:allocation-report:update')" :to="`/finance/allocation-report/${report._id}/edit`">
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

              <td v-if="columns['date']?.isVisible" class="whitespace-nowrap">{{ formatDate(report.date) }}</td>
              <td v-if="columns['form']?.isVisible" class="whitespace-nowrap">
                <router-link :to="`/finance/allocation-report/${report._id}`" class="text-blue">{{ report.form.number }}</router-link>
              </td>
              <td v-if="columns['cash_account']?.isVisible">{{ report.cash_account.code }} - {{ report.cash_account.name }}</td>
              <td v-if="columns['chart_of_account']?.isVisible">{{ report.chart_of_account.code }} - {{ report.chart_of_account.name }}</td>
              <td v-if="columns['description']?.isVisible">{{ report.description }}</td>
              <td v-if="columns['in']?.isVisible" class="text-right">{{ formatAmount(report.in) }}</td>
              <td v-if="columns['out']?.isVisible" class="text-right">{{ formatAmount(report.out) }}</td>
              <td v-if="columns['balance']?.isVisible" class="text-right">{{ formatAmount(balances.get(report._id) ?? 0) }}</td>
              <td v-if="columns['reconcile']?.isVisible">
                <base-checkbox v-model="report.reconcile" />
              </td>
            </tr>
          </template>

          <!-- Totals of the rows on this page -->
          <template v-if="!isLoading && bankReports?.length && amountColspan">
            <tr class="font-bold">
              <td :colspan="labelColspan" class="text-right">Total</td>
              <td v-if="columns['in']?.isVisible" class="text-right">{{ formatAmount(totalIn) }}</td>
              <td v-if="columns['out']?.isVisible" class="text-right">{{ formatAmount(totalOut) }}</td>
              <td v-if="columns['balance']?.isVisible"></td>
              <td v-if="columns['reconcile']?.isVisible"></td>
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
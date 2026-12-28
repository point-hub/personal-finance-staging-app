<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getAccountingGeneralLedgersApi } from '@/api/accounting/general-ledger/get.api';
import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import SelectMasterCustomerGroup from '@/pages/master/customers/components/select-master-customer-group.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import { ACCOUNTING_GENERAL_LEDGER_MODULE } from '../constants';

/** One row of the general ledger report. */
interface IGeneralLedgerRow {
  _id: string
  date: string
  form: { number: string }
  description: string
  account: { code: string, name: string }
  ref_account: { code: string, name: string }
  debit: number
  credit: number
  balance: number
}

/** Set to `false` once the API returns real data. */
const USE_EXAMPLE_DATA = true;

const cash = { code: '11101', name: 'Cash' };

const exampleData: IGeneralLedgerRow[] = [
  { _id: '1', date: '2026-12-01', form: { number: 'FIN/CASH/IN/1' }, description: 'Cash sales', account: cash, ref_account: { code: '41101', name: 'Sales' }, debit: 2500000, credit: 0, balance: 2500000 },
  { _id: '2', date: '2026-12-03', form: { number: 'FIN/CASH/OUT/1' }, description: 'Office electricity bill', account: cash, ref_account: { code: '52102', name: 'Office Electricity Expense' }, debit: 0, credit: 750000, balance: 1750000 },
  { _id: '3', date: '2026-12-10', form: { number: 'FIN/CASH/IN/2' }, description: 'Customer invoice payment', account: cash, ref_account: { code: '11302', name: 'Accounts Receivable' }, debit: 12000000, credit: 0, balance: 13750000 },
  { _id: '4', date: '2026-12-15', form: { number: 'FIN/CASH/OUT/2' }, description: 'Office rent for December', account: cash, ref_account: { code: '52107', name: 'Rent Expense' }, debit: 0, credit: 5000000, balance: 8750000 },
  { _id: '5', date: '2026-12-20', form: { number: 'FIN/CASH/OUT/3' }, description: 'Year-end promotion', account: cash, ref_account: { code: '53102', name: 'Advertising Expense' }, debit: 0, credit: 1250000, balance: 7500000 },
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
  settingKey: ACCOUNTING_GENERAL_LEDGER_MODULE.SETTING_KEY.LIST_TABLE,
  columns: {
    date: { label: 'Date', isVisible: true, isSelectable: false },
    form: { label: 'Form', isVisible: true, isSelectable: true },
    description: { label: 'Description', isVisible: true, isSelectable: true },
    account: { label: 'Account', isVisible: true, isSelectable: true },
    ref_account: { label: 'Reference Account', isVisible: true, isSelectable: true },
    debit: { label: 'Debit', isVisible: true, isSelectable: true },
    credit: { label: 'Credit', isVisible: true, isSelectable: true },
    balance: { label: 'Balance', isVisible: true, isSelectable: true },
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
  },
  initialSearch: {
    all: '',
    form: '',
    description: '',
    account: '',
    ref_account: '',
  },
  initialSortKeys: {
    date: 1,
    form: 0,
    description: 0,
    account: 0,
    ref_account: 0,
    debit: 0,
    credit: 0,
    balance: 0,
  },
});

/**
 * Utilities for updating query parameters in the URL.
 */
const { updateQueryParams, applyQueryParams } = useQueryParams();
const route = useRoute();
const router = useRouter();

/**
 * Reactive references
 */
const generalLedgers = ref<IGeneralLedgerRow[]>();
const isInitialSetup = ref(true);
const isLoading = ref(false);

const formatDate = (date: string) => new Date(date).toLocaleDateString('id-ID');
const formatAmount = (amount: number) => amount.toLocaleString('id-ID');

const totalDebit = computed(() => (generalLedgers.value ?? []).reduce((sum, row) => sum + row.debit, 0));
const totalCredit = computed(() => (generalLedgers.value ?? []).reduce((sum, row) => sum + row.credit, 0));
const endingBalance = computed(() => generalLedgers.value?.at(-1)?.balance ?? 0);

/** Columns to the left of the amount columns. */
const labelColspan = computed(() =>
  (['date', 'form', 'description', 'account', 'ref_account'] as const).filter((key) => columns[key]?.isVisible).length,
);

/**
 * Function triggered when pagination page changes.
 * Fetches new data for the updated page and updates query params.
 */
const onPageUpdate = async () => {
  if (!isInitialSetup.value) {
    await getAccountingGeneralLedgers(pagination.page);
    await updateQueryParams({ 'page': pagination.page.toString() });
  }
};

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getAccountingGeneralLedgers();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page number to fetch (default 1)
 */
const getAccountingGeneralLedgers = async (page = 1) => {
  if (USE_EXAMPLE_DATA) {
    generalLedgers.value = exampleData;
    pagination.total_document = exampleData.length;
    return;
  }

  try {
    isLoading.value = true;
    const response = await getAccountingGeneralLedgersApi({
      filter,
      search,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    generalLedgers.value = response.data as unknown as IGeneralLedgerRow[];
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
  await getAccountingGeneralLedgers();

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
  await getAccountingGeneralLedgers(pagination.page);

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

const group_id = ref();
</script>

<template>
  <base-card title="Accounting General Ledger">
    <div class="flex flex-col-reverse lg:flex-row gap-2 items-end lg:items-center justify-between mb-8">
      <div class="flex-1 w-full">
        <select-master-customer-group placeholder="Select Account" v-model="group_id" />
      </div>
      <div class="flex gap-1">
        <base-button color="info" @click="open()" :disabled="isLoading" class="font-bold">
          <base-icon class="i-ph-bold:sliders-horizontal" />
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
            <th v-if="columns['description']?.isVisible">
              <base-input v-model="search.description" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['account']?.isVisible">
              <base-input v-model="search.account" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['ref_account']?.isVisible">
              <base-input v-model="search.ref_account" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['debit']?.isVisible"></th>
            <th v-if="columns['credit']?.isVisible"></th>
            <th v-if="columns['balance']?.isVisible"></th>
          </tr>
        </thead>

        <tbody>
          <!-- Loading state with loader spanning all columns -->
          <tr v-if="isLoading">
            <td :colspan="countVisibleColumns">
              <p class="w-full h-32 flex items-center justify-center gap-2 text-center text-xl">
                <base-loader type="classic" sample="2" />
              </p>
            </td>
          </tr>

          <!-- Show data not found message if result is empty -->
          <tr v-if="!isLoading && generalLedgers?.length === 0">
            <td :colspan="countVisibleColumns">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <!-- Render report rows -->
          <template v-if="!isLoading && generalLedgers && generalLedgers.length > 0">
            <tr v-for="row in generalLedgers" :key="row._id">
              <td v-if="columns['date']?.isVisible" class="whitespace-nowrap">{{ formatDate(row.date) }}</td>
              <td v-if="columns['form']?.isVisible" class="whitespace-nowrap">{{ row.form.number }}</td>
              <td v-if="columns['description']?.isVisible">{{ row.description }}</td>
              <td v-if="columns['account']?.isVisible">{{ row.account.code }} - {{ row.account.name }}</td>
              <td v-if="columns['ref_account']?.isVisible">{{ row.ref_account.code }} - {{ row.ref_account.name }}</td>
              <td v-if="columns['debit']?.isVisible" class="text-right">{{ formatAmount(row.debit) }}</td>
              <td v-if="columns['credit']?.isVisible" class="text-right">{{ formatAmount(row.credit) }}</td>
              <td v-if="columns['balance']?.isVisible" class="text-right">{{ formatAmount(row.balance) }}</td>
            </tr>
            <tr class="font-bold">
              <td v-if="labelColspan" :colspan="labelColspan" class="text-right">Total</td>
              <td v-if="columns['debit']?.isVisible" class="text-right">{{ formatAmount(totalDebit) }}</td>
              <td v-if="columns['credit']?.isVisible" class="text-right">{{ formatAmount(totalCredit) }}</td>
              <td v-if="columns['balance']?.isVisible" class="text-right">{{ formatAmount(endingBalance) }}</td>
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
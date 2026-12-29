<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getFinanceCashPaymentsApi, type IFinanceCashPaymentData } from '@/api/finance/cash-payments/get.api';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import { FINANCE_CASH_PAYMENTS_MODULE } from '../constants';

interface ICashPaymentDetail {
  account: string
  description: string
  value: number
}

type CashPaymentRow = IFinanceCashPaymentData & {
  details?: ICashPaymentDetail[]
}

/**
 * Example data for local preview / fallback when API is empty or unavailable.
 */
const EXAMPLE_CASH_PAYMENTS: CashPaymentRow[] = [
  {
    _id: 'cp-001',
    date: '2026-12-28',
    code: 'CASH/PAY/26120001',
    contact: 'PT Sumber Makmur',
    cash_account: '11101 - Kas',
    received: 0,
    disbursed: 18500000,
    details: [
      { account: '2101 - Accounts Payable', description: 'Settlement Invoice INV/2026/1142', value: 15000000 },
      { account: '5204 - Freight Expense', description: 'Surabaya-Sidoarjo delivery surcharge', value: 3475000 },
      { account: '5301 - Bank Admin Fee', description: 'Interbank transfer fee', value: 25000 },
    ],
  },
  {
    _id: 'cp-002',
    date: '2026-12-27',
    code: 'CASH/RCV/26120002',
    contact: 'CV Bintang Timur',
    cash_account: '11101 - Kas',
    received: 9250000,
    disbursed: 0,
    details: [
      { account: '1102 - Accounts Receivable', description: 'Partial payment INV/2026/1098', value: 7500000 },
      { account: '4101 - Sales Revenue', description: 'Spot cash order green bean sample', value: 1750000 },
    ],
  },
  {
    _id: 'cp-003',
    date: '2026-12-26',
    code: 'CASH/PAY/26120003',
    contact: 'PT Karya Logistik',
    cash_account: '11101 - Kas',
    received: 0,
    disbursed: 4800000,
    details: [
      { account: '5204 - Freight Expense', description: 'Warehouse pickup trip #19', value: 4800000 },
    ],
  },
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
  settingKey: FINANCE_CASH_PAYMENTS_MODULE.SETTING_KEY.LIST_TABLE,
  columns: {
    date: { label: 'Date', isVisible: true, isSelectable: false },
    code: { label: 'Code', isVisible: true, isSelectable: true },
    contact: { label: 'Paid by / to', isVisible: true, isSelectable: true },
    cash_account: { label: 'Cash Account', isVisible: true, isSelectable: true },
    received: { label: 'Received', isVisible: true, isSelectable: true },
    disbursed: { label: 'Disbursed', isVisible: true, isSelectable: true },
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
  initialFilter: {},
  initialSearch: {
    all: '',
    date: '',
    code: '',
    contact: '',
    cash_account: '',
    received: '',
    disbursed: '',
  },
  initialSortKeys: {
    date: 0,
    code: 0,
    contact: 0,
    cash_account: 0,
    received: 0,
    disbursed: 0,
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
const cashPayments = ref<CashPaymentRow[]>(EXAMPLE_CASH_PAYMENTS);
const isUsingExampleData = ref(true);
const isInitialSetup = ref(true);
const isLoading = ref(false);
const expandedIds = ref<Set<string>>(new Set([]));

const toggleExpand = (id: string) => {
  const next = new Set(expandedIds.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  expandedIds.value = next;
};

const formatCurrency = (value: number | string | undefined) => {
  if (value === undefined || value === null || value === '') return '-';
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

const sumDetails = (details: ICashPaymentDetail[] | undefined) => {
  if (!details?.length) return 0;
  return details.reduce((acc, item) => acc + (Number(item.value) || 0), 0);
};

/**
 * Function triggered when pagination page changes.
 * Fetches new data for the updated page and updates query params.
 */
const onPageUpdate = async () => {
  if (!isInitialSetup.value) {
    await getFinanceCashPayments(pagination.page);
    await updateQueryParams({ page: pagination.page.toString() });
  }
};

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getFinanceCashPayments();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Falls back to EXAMPLE_CASH_PAYMENTS if the API returns no rows or errors.
 * @param page - Current page number to fetch (default 1)
 */
const getFinanceCashPayments = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getFinanceCashPaymentsApi({
      filter,
      search,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    const rows = (response.data ?? []) as CashPaymentRow[];
    if (rows.length > 0) {
      cashPayments.value = rows;
      isUsingExampleData.value = false;
    } else {
      cashPayments.value = EXAMPLE_CASH_PAYMENTS;
      isUsingExampleData.value = true;
    }
    Object.assign(pagination, response.pagination);
  } catch (error) {
    cashPayments.value = EXAMPLE_CASH_PAYMENTS;
    isUsingExampleData.value = true;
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

  await router.push({ query: undefined });

  resetPagination(pageSize.value.size);
  resetTableSetting();
  resetFilter();
  expandedIds.value = new Set(['cp-001']);

  await getFinanceCashPayments();

  setTimeout(() => { isInitialSetup.value = false; }, 1000);
};

/**
 * Lifecycle hook: runs when component is mounted.
 * Applies query params to state and fetches initial data.
 */
onMounted(async () => {
  isInitialSetup.value = true;

  await loadSetting().catch(() => {});

  pagination.page_size = pageSize.value.size;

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

  await getFinanceCashPayments(pagination.page);

  setTimeout(() => { isInitialSetup.value = false; }, 1000);
});

watchDebounced([filter, search], async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ filter, search });
    await resetPageAndFetch();
  }
}, { debounce: 500, maxWait: 1000 });

watch(pageSize, async () => {
  if (!isInitialSetup.value) {
    pagination.page_size = pageSize.value.size;
    await updateQueryParams({ 'page-size': pagination.page_size.toString() });
    await resetPageAndFetch();
  }
});

watch(visibleColumns, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ columns: visibleColumns.value });
  }
});

watch(sort, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ sort: sortObjectToString(sort) });
    await resetPageAndFetch();
  }
});
</script>

<template>
  <base-card title="Finance Cash Payment">
    <div class="flex flex-col-reverse lg:flex-row gap-2 items-end lg:items-center justify-between mb-8">
      <div class="flex-1 w-full">
        <base-input v-model="search.all" placeholder="Search..." border="full" :readonly="isLoading">
          <template #prefix>
            <base-icon icon="i-fa-solid:magnifying-glass" />
          </template>
        </base-input>
      </div>
      <div class="flex gap-1">
        <router-link v-if="authStore.hasPermission('finance:cash-payments:create')" to="/finance/cash-payments/create?type=pay">
          <base-button color="primary" shape="sharp" class="font-bold">
            <base-icon class="i-lucide:square-plus" /> PAY
          </base-button>
        </router-link>
        <router-link v-if="authStore.hasPermission('finance:cash-payments:create')" to="/finance/cash-payments/create?type=receive">
          <base-button color="primary" shape="sharp" class="font-bold">
            <base-icon class="i-lucide:square-plus" /> RECEIVE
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
            <template v-for="(column, key) in columns">
              <th :key="key" v-if="columns[key]?.isVisible">
                <div
                  class="flex items-center gap-2 whitespace-nowrap"
                  :class="key === 'received' || key === 'disbursed' ? 'justify-end' : 'justify-start'"
                >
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

          <tr class="bg-white dark:bg-slate-900 font-normal">
            <th class="w-1"></th>

            <th v-if="columns['date']?.isVisible">
              <base-input v-model="search.date" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['code']?.isVisible">
              <base-input v-model="search.code" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['contact']?.isVisible">
              <base-input v-model="search.contact" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['cash_account']?.isVisible">
              <base-input v-model="search.cash_account" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['received']?.isVisible">
              <base-input v-model="search.received" placeholder="Search..." :readonly="isLoading" border="none" paddingless align="right" />
            </th>
            <th v-if="columns['disbursed']?.isVisible">
              <base-input v-model="search.disbursed" placeholder="Search..." :readonly="isLoading" border="none" paddingless  />
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="isLoading">
            <td :colspan="countVisibleColumns + 1">
              <p class="w-full h-32 flex items-center justify-center gap-2 text-center text-xl">
                <base-loader type="classic" sample="2" />
              </p>
            </td>
          </tr>

          <tr v-if="!isLoading && cashPayments?.length === 0 && route.query">
            <td :colspan="countVisibleColumns + 1">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <template v-if="!isLoading && cashPayments && cashPayments.length > 0">
            <template v-for="(financeCashPayment, index) in cashPayments" :key="financeCashPayment._id">
              <tr
                class="border-t border-slate-300 dark:border-slate-600 text-sm"
                :class="expandedIds.has(financeCashPayment._id)
                  ? 'bg-blue-100 dark:bg-blue-950 font-semibold'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'"
              >
                <td class="whitespace-nowrap">
                  <div class="flex items-center gap-1">
                    <base-button
                      size="xs"
                      variant="text"
                      class="p-1!"
                      :disabled="!financeCashPayment.details?.length"
                      @click="toggleExpand(financeCashPayment._id)"
                    >
                      <base-icon :icon="expandedIds.has(financeCashPayment._id) ? 'i-lucide:chevron-down' : 'i-lucide:chevron-right'" />
                    </base-button>
                  </div>
                </td>

                <td v-if="columns['date']?.isVisible" class="whitespace-nowrap tabular-nums">
                  <router-link :to="`/finance/cash-payments/${financeCashPayment._id}`" class="text-blue">
                    {{ financeCashPayment.date }}
                  </router-link>
                </td>
                <td v-if="columns['code']?.isVisible" class="whitespace-nowrap font-mono">
                  {{ financeCashPayment.code }}
                </td>
                <td v-if="columns['contact']?.isVisible">
                  {{ financeCashPayment.contact }}
                </td>
                <td v-if="columns['cash_account']?.isVisible">
                  {{ financeCashPayment.cash_account }}
                </td>
                <td v-if="columns['received']?.isVisible" class="text-right tabular-nums whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                  {{ financeCashPayment.received ? formatCurrency(financeCashPayment.received) : '-' }}
                </td>
                <td v-if="columns['disbursed']?.isVisible" class="text-right tabular-nums whitespace-nowrap text-red-700 dark:text-red-400">
                  {{ financeCashPayment.disbursed ? formatCurrency(financeCashPayment.disbursed) : '-' }}
                </td>
              </tr>

              <tr v-if="expandedIds.has(financeCashPayment._id) && financeCashPayment.details?.length">
                <td :colspan="countVisibleColumns + 1" class="pt-1 pb-5 pr-3 pl-10 bg-blue-50 dark:bg-slate-900">
                  <table class="w-full text-sm border-l-4 border-blue-500 bg-white dark:bg-slate-800">
                    <thead class="text-slate-600 dark:text-slate-300 border-b border-slate-300 dark:border-slate-600">
                      <tr>
                        <th class="px-4 py-2 text-left">Account</th>
                        <th class="px-4 py-2 text-left">Allocation</th>
                        <th class="px-4 py-2 text-left">Description</th>
                        <th class="px-4 py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
                      <tr v-for="(detail, dIndex) in financeCashPayment.details" :key="dIndex">
                        <td class="px-4 py-2.5 whitespace-nowrap">{{ detail.account }}</td>
                        <td class="px-4 py-2.5">Allocation Lorem ipsum dolor sit amet</td>
                        <td class="px-4 py-2.5">{{ detail.description }}</td>
                        <td class="px-4 py-2.5 text-right tabular-nums whitespace-nowrap">{{ formatCurrency(detail.value) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </template>
          </template>
        </tbody>
      </base-table>

      <base-pagination
        v-if="!isLoading"
        v-model="pagination.page"
        :page-size="pagination.page_size"
        :total-document="pagination.total_document"
        @update:model-value="onPageUpdate()"
      />
    </div>
  </base-card>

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
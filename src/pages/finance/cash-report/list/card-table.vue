<script setup lang="ts">
import { numberFormat } from '@point-hub/js-utils';
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getFinanceCashPaymentsApi, type IFinanceCashPaymentData } from '@/api/finance/cash-payments/get.api';
import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import ChooseContacts from '@/components/choose-contacts.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import ChooseMasterChartOfAccount from '@/pages/master/chart-of-accounts/components/choose-master-chart-of-account.vue';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { formatDate } from '@/utils/date';

import { FINANCE_CASH_REPORT_MODULE } from '../constants';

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
  settingKey: FINANCE_CASH_REPORT_MODULE.SETTING_KEY.LIST_TABLE,
  columns: {
    date: { label: 'Date', isVisible: true, isSelectable: false },
    code: { label: 'Code', isVisible: true, isSelectable: true },
    contact: { label: 'Paid by / to', isVisible: true, isSelectable: true },
    cash_account: { label: 'Cash Account', isVisible: true, isSelectable: true },
    account: { label: 'Offset Account', isVisible: true, isSelectable: true },
    description: { label: 'Description', isVisible: true, isSelectable: true },
    received: { label: 'Received', isVisible: true, isSelectable: true },
    disbursed: { label: 'Disbursed', isVisible: true, isSelectable: true },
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
    created_at_from: '',
    created_at_to: '',
    contact_id: '',
    cash_account_id: '',
  },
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
const financeCashPayments = ref<IFinanceCashPaymentData[]>([]);
const isInitialSetup = ref(true);
const isLoading = ref(false);
const expandedIds = ref<Set<string>>(new Set());
const balances = computed(() => {
  const result = new Map<string, number>();
  let balance = 0;

  for (const payment of financeCashPayments.value) {
    for (const detail of payment.details ?? []) {
      const amount = Number(detail.amount ?? 0);
      if (payment.type === 'receive') balance += amount;
      if (payment.type === 'pay') balance -= amount;
      result.set(`${payment._id}-${detail.row_id}`, balance);
    }
  }

  return result;
});

const toggleExpand = (id: string) => {
  const next = new Set(expandedIds.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  expandedIds.value = next;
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
 * @param page - Current page number to fetch (default 1)
 */
const getFinanceCashPayments = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getFinanceCashPaymentsApi({
      filter: {
        ...filter,
        created_at_from: formatDate(filter.created_at_from, { boundary: 'start-of-day' }),
        created_at_to: formatDate(filter.created_at_to, { boundary: 'end-of-day' }),
      },
      search,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    financeCashPayments.value = (response.data ?? []) as IFinanceCashPaymentData[];
    Object.assign(pagination, response.pagination);
  } catch (error) {
    financeCashPayments.value = [];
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
  expandedIds.value = new Set();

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

const totals = computed(() => {
  let received = 0;
  let disbursed = 0;

  for (const payment of financeCashPayments.value) {
    for (const detail of payment.details ?? []) {
      const amount = Number(detail.amount ?? 0);
      if (payment.type === 'receive') received += amount;
      if (payment.type === 'pay') disbursed += amount;
    }
  }

  return { received, disbursed, balance: received - disbursed };
});
</script>

<template>
  <base-card title="Finance Cash Payments">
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
            <template v-for="(column, key) in columns">
              <th :key="key" v-if="columns[key]?.isVisible">
                <div
                  class="flex items-center gap-2 whitespace-nowrap"
                >
                  <!-- <base-button size="xs" class="p-0!" @click="toggleSort(key)">
                    <base-icon v-if="sort[key] === 0" icon="i-fa-solid:bars" class="h-3 w-3" />
                    <base-icon v-if="sort[key] === 1" icon="i-ph-bold:sort-ascending" />
                    <base-icon v-if="sort[key] === -1" icon="i-ph-bold:sort-descending" />
                  </base-button> -->
                  <span>{{ column.label }}</span>
                </div>
              </th>
            </template>
          </tr>

          <tr class="bg-white dark:bg-slate-900 font-normal">
            <th v-if="columns['date']?.isVisible">
              <base-date-range-picker
                v-model:date_from="filter.created_at_from"
                v-model:date_to="filter.created_at_to"
                placeholder="Search..."
                :readonly="isLoading"
                border="none"
                paddingless
              />
            </th>
            <th v-if="columns['code']?.isVisible">
              <base-input v-model="search.code" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['contact']?.isVisible">
              <choose-contacts v-model="filter.contact_id" title="Choose Contacts" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['cash_account']?.isVisible">
              <choose-master-chart-of-account v-model="filter.cash_account_id" title="Choose Master Chart of Accounts" placeholder="Search..." :readonly="isLoading" border="none" paddingless account_role="cash" />
            </th>
            <th v-if="columns['account']?.isVisible">
              <choose-master-chart-of-account v-model="filter.account_id" title="Choose Master Chart of Accounts" placeholder="Search..." :readonly="isLoading" border="none" paddingless account_role="cash" />
            </th>
            <th v-if="columns['description']?.isVisible">
              <base-input v-model="filter.description" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['received']?.isVisible">
              <base-input v-model="filter.received" align="right" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['disbursed']?.isVisible">
              <base-input v-model="filter.disbursed" align="right" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['balance']?.isVisible"></th>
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

          <tr v-if="!isLoading && financeCashPayments?.length === 0 && route.query">
            <td :colspan="countVisibleColumns + 1">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <template v-if="!isLoading && financeCashPayments && financeCashPayments.length > 0">
            <template v-for="financeCashPayment in financeCashPayments" :key="financeCashPayment._id">
              <tr v-for="detail in financeCashPayment.details" :key="detail.row_id" class="border-t border-slate-300 dark:border-slate-600 text-sm">
                <td v-if="columns['date']?.isVisible" class="whitespace-nowrap tabular-nums">
                  {{ financeCashPayment.date }}
                </td>
                <td v-if="columns['code']?.isVisible" class="whitespace-nowrap font-mono">
                  <router-link :to="`/finance/cash-payments/${financeCashPayment._id}`" class="text-blue">
                    {{ financeCashPayment.code }}
                  </router-link>
                </td>
                <td v-if="columns['contact']?.isVisible" class="whitespace-nowrap">
                  {{ financeCashPayment.contact?.code }} - {{ financeCashPayment.contact?.name }}
                </td>
                <td v-if="columns['cash_account']?.isVisible" class="whitespace-nowrap">
                  {{ financeCashPayment.cash_account?.code }} - {{ financeCashPayment.cash_account?.name }}
                </td>
                <td v-if="columns['cash_account']?.isVisible" class="whitespace-nowrap">
                  {{ detail.account?.code }} - {{ detail.account?.name }}
                </td>
                <td v-if="columns['description']?.isVisible" class="whitespace-nowrap">
                  {{ detail.description }}
                </td>
                <td v-if="columns['received']?.isVisible" class="text-right tabular-nums whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                  {{ financeCashPayment.type === 'receive' ? numberFormat(detail.amount ?? 0) : 0 }}
                </td>
                <td v-if="columns['disbursed']?.isVisible" class="text-right tabular-nums whitespace-nowrap text-red-700 dark:text-red-400">
                  {{ financeCashPayment.type === 'pay' ? numberFormat(detail.amount ?? 0) : 0 }}
                </td>
                <td v-if="columns['balance']?.isVisible" class="text-right tabular-nums whitespace-nowrap font-bold">
                  {{ numberFormat(balances.get(`${financeCashPayment._id}-${detail.row_id}`) ?? 0) }}
                </td>
              </tr>
            </template>
            <tr v-if="!isLoading && financeCashPayments.length > 0" class="border-t-2 border-slate-400 dark:border-slate-500 text-sm font-bold">
              <td :colspan="countVisibleColumns - 3" class="text-right">TOTAL</td>
              <td v-if="columns['received']?.isVisible" class="text-right tabular-nums whitespace-nowrap font-bold">
                {{ numberFormat(totals.received) }}
              </td>
              <td v-if="columns['disbursed']?.isVisible" class="text-right tabular-nums whitespace-nowrap font-bold">
                {{ numberFormat(totals.disbursed) }}
              </td>
              <td v-if="columns['balance']?.isVisible"></td>
            </tr>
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
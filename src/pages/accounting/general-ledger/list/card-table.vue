<script setup lang="ts">
import { numberFormat } from '@point-hub/js-utils';
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getGeneralLedgerApi, type IGeneralLedgerResponse } from '@/api/finance/cash-payments/general-ledger.api';
import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import ChooseMasterChartOfAccount from '@/pages/master/chart-of-accounts/components/choose-master-chart-of-account.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

const {
  isOpen, open, close, columns, visibleColumns, countVisibleColumns,
  pageSize, pageSizeOptions, resetTableSetting, loadSetting,
} = useTableSetting({
  settingKey: 'finance:general-ledger:table',
  columns: {
    date: { label: 'Date', isVisible: true, isSelectable: false },
    code: { label: 'Code', isVisible: true, isSelectable: true },
    account: { label: 'Offset Account', isVisible: true, isSelectable: true },
    description: { label: 'Description', isVisible: true, isSelectable: true },
    debit: { label: 'Debit', isVisible: true, isSelectable: true },
    credit: { label: 'Credit', isVisible: true, isSelectable: true },
    balance: { label: 'Balance', isVisible: true, isSelectable: true },
  },
});

const { filter, search, sort, resetFilter, pagination, resetPagination } = useTableFilter({
  initialFilter: { account_id: '', date_from: '', date_to: '' },
  initialSearch: { all: '' },
  initialSortKeys: { date: 0 },
});

const { updateQueryParams, applyQueryParams } = useQueryParams();
const route = useRoute();
const router = useRouter();

const report = ref<IGeneralLedgerResponse | null>(null);
const isInitialSetup = ref(true);
const isLoading = ref(false);

const hasAccount = computed(() => !['', 'null', 'undefined'].includes(String(filter.account_id ?? '')));

const labelColspan = computed(() =>
  (['date', 'code', 'account', 'description'] as const).filter(key => columns[key]?.isVisible).length,
);

/** The API expects YYYY-MM-DD. */
const toDate = (value: string) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return undefined;

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const getReport = async (page = 1) => {
  if (!hasAccount.value) {
    report.value = null;
    pagination.total_document = 0;
    return;
  }

  try {
    isLoading.value = true;
    const response = await getGeneralLedgerApi({
      account_id: filter.account_id,
      date_from: toDate(filter.date_from),
      date_to: toDate(filter.date_to),
      page,
      page_size: pagination.page_size,
    });
    report.value = response;
    Object.assign(pagination, response.pagination);
  } catch (error) {
    report.value = null;
    const errorResponse = handleError(error);
    if (errorResponse.message) {
      toast(errorResponse.message, { lists: errorResponse.lists, color: 'danger' });
    }
  } finally {
    isLoading.value = false;
  }
};

const onPageUpdate = async () => {
  if (isInitialSetup.value) return;
  await getReport(pagination.page);
  await updateQueryParams({ page: pagination.page.toString() });
};

const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getReport();
};

const onResetFilter = async () => {
  isInitialSetup.value = true;
  await router.push({ query: undefined });
  resetPagination(pageSize.value.size);
  resetTableSetting();
  resetFilter();
  await getReport();
  setTimeout(() => { isInitialSetup.value = false; }, 1000);
};

onMounted(async () => {
  await loadSetting().catch(() => {});
  pagination.page_size = pageSize.value.size;

  applyQueryParams({
    query: route.query, filter, search, sort, pagination, pageSize, pageSizeOptions, columns,
  });

  await getReport(pagination.page);
  setTimeout(() => { isInitialSetup.value = false; }, 1000);
});

watchDebounced(filter, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ filter });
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
</script>

<template>
  <base-card title="General Ledger">
    <div class="flex flex-col lg:flex-row gap-2 lg:items-center mb-8">
      <div class="flex-1">
        <choose-master-chart-of-account v-model="filter.account_id" title="Choose Account" placeholder="Select Account" :readonly="isLoading" />
      </div>
      <base-button color="info" @click="open()" :disabled="isLoading" class="font-bold">
        <base-icon class="i-ph-bold:sliders-horizontal" />
      </base-button>
    </div>

    <div class="flex flex-col gap-4">
      <base-table>
        <thead>
          <tr>
            <template v-for="(column, key) in columns" :key="key">
              <th v-if="column.isVisible" class="whitespace-nowrap">{{ column.label }}</th>
            </template>
          </tr>
        </thead>

        <tbody>
          <tr v-if="isLoading">
            <td :colspan="countVisibleColumns">
              <p class="w-full h-32 flex items-center justify-center">
                <base-loader type="classic" sample="2" />
              </p>
            </td>
          </tr>

          <tr v-else-if="!report">
            <td :colspan="countVisibleColumns">
              <div class="p-10 text-center">
                <p class="text-xl">{{ hasAccount ? 'Data Not Available' : 'Select an account' }}</p>
                <base-button v-if="hasAccount" @click="onResetFilter" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <template v-else>
            <tr v-if="pagination.page === 1" class="text-sm font-bold">
              <td :colspan="labelColspan">OPENING BALANCE</td>
              <td v-if="columns['debit']?.isVisible"></td>
              <td v-if="columns['credit']?.isVisible"></td>
              <td v-if="columns['balance']?.isVisible" class="text-right tabular-nums">{{ numberFormat(report.opening_balance) }}</td>
            </tr>

            <tr v-for="row in report.data" :key="`${row.source}-${row._id}-${row.row_id}`" class="border-t border-slate-300 dark:border-slate-600 text-sm">
              <td v-if="columns['date']?.isVisible" class="whitespace-nowrap tabular-nums">{{ row.date }}</td>
              <td v-if="columns['code']?.isVisible" class="whitespace-nowrap font-mono">
                <router-link :to="`/finance/${row.source}-payments/${row._id}`" class="text-blue">{{ row.code }}</router-link>
              </td>
              <td v-if="columns['account']?.isVisible" class="whitespace-nowrap">
                {{ row.offset_account?.code }} - {{ row.offset_account?.name }}
              </td>
              <td v-if="columns['description']?.isVisible">{{ row.description }}</td>
              <td v-if="columns['debit']?.isVisible" class="text-right tabular-nums whitespace-nowrap">{{ numberFormat(row.debit) }}</td>
              <td v-if="columns['credit']?.isVisible" class="text-right tabular-nums whitespace-nowrap">{{ numberFormat(row.credit) }}</td>
              <td v-if="columns['balance']?.isVisible" class="text-right tabular-nums whitespace-nowrap font-bold">{{ numberFormat(row.balance) }}</td>
            </tr>
          </template>
        </tbody>
      </base-table>

      <base-pagination
        v-if="!isLoading && report"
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
<script setup lang="ts">
import { numberFormat } from '@point-hub/js-utils';
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getAccountingJournalsApi, type IAccountingJournalData } from '@/api/accounting/journals/get.api';
import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { useQueryParams } from '@/composables/use-query-params';
import { useTableFilter } from '@/composables/use-table-filter';
import { useTableSetting } from '@/composables/use-table-setting';
import ChooseMasterAllocation from '@/pages/master/allocations/components/choose-master-allocation.vue';
import ChooseMasterChartOfAccount from '@/pages/master/chart-of-accounts/components/choose-master-chart-of-account.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { formatDate, formatDateTime } from '@/utils/date';

import { ACCOUNTING_JOURNALS_MODULE } from '../constants';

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
  settingKey: ACCOUNTING_JOURNALS_MODULE.SETTING_KEY.LIST_TABLE,
  columns: {
    date: { label: 'Date', isVisible: true, isSelectable: false },
    source: { label: 'Source', isVisible: true, isSelectable: false },
    chart_of_account: { label: 'Account', isVisible: true, isSelectable: false },
    allocation: { label: 'Allocation', isVisible: true, isSelectable: true },
    description: { label: 'Description', isVisible: true, isSelectable: true },
    debit: { label: 'Debit', isVisible: true, isSelectable: false },
    credit: { label: 'Credit', isVisible: true, isSelectable: false },
    status: { label: 'Status', isVisible: true, isSelectable: true },
    created_at: { label: 'Created at', isVisible: false, isSelectable: true },
    created_by: { label: 'Created By', isVisible: false, isSelectable: true },
  },
});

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
    date_from: '',
    date_to: '',
    source_type: '',
    status: '',
  },
  initialSearch: {
    all: '',
    description: '',
  },
  initialSortKeys: {
    date: -1,
    source_type: 0,
    description: 0,
    debit: 0,
    credit: 0,
    status: 0,
  },
});

const { updateQueryParams, applyQueryParams } = useQueryParams();
const route = useRoute();
const router = useRouter();

const journals = ref<IAccountingJournalData[]>();
const isInitialSetup = ref(true);
const isLoading = ref(false);
const isSortable = (key: string) => key in sort;

const statusColors = {
  posted: 'success',
  reversed: 'danger',
  reversal: 'info',
} as const;

const shadedRows = computed(() => {
  const rows = journals.value ?? [];
  const accountsByPair = new Map<string, string[]>();

  for (const row of rows) {
    const accounts = accountsByPair.get(row.pair_id) ?? [];
    accountsByPair.set(row.pair_id, [...accounts, String(row.chart_of_account_id)]);
  }

  // Sorted, so both lines of a pair get the same key
  const keys = rows.map((row) => [...accountsByPair.get(row.pair_id)!].sort().join('|'));
  let shaded = false;

  return keys.map((key, index) => {
    if (index > 0 && key !== keys[index - 1]) {
      shaded = !shaded;
    }

    return shaded;
  });
});

const onPageUpdate = async () => {
  if (!isInitialSetup.value) {
    await getAccountingJournals(pagination.page);
    await updateQueryParams({ 'page': pagination.page.toString() });
  }
};

const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getAccountingJournals();
};

const getAccountingJournals = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getAccountingJournalsApi({
      filter: {
        ...filter,
        created_at_from: formatDate(filter.created_at_from, { boundary: 'start-of-day' }),
        created_at_to: formatDate(filter.created_at_to, { boundary: 'end-of-day' }),
        date_from: formatDate(filter.date_from, { boundary: 'start-of-day' }),
        date_to: formatDate(filter.date_to, { boundary: 'end-of-day' }),
      },
      search,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    journals.value = response.data;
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

const onResetFilter = async () => {
  isInitialSetup.value = true;

  await router.push({ query: undefined });

  resetPagination(pageSize.value.size);
  resetTableSetting();
  resetFilter();

  await getAccountingJournals();

  setTimeout(() => { isInitialSetup.value = false; }, 1000);
};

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

  await getAccountingJournals(pagination.page);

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
    await updateQueryParams({ 'columns': visibleColumns.value });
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
  <base-card title="Accounting Journal">
    <div class="flex flex-col lg:flex-row gap-2 items-end lg:items-center justify-between mb-8">
      <div class="flex-1 w-full">
        <base-input v-model="search.all" placeholder="Search..." border="full" :readonly="isLoading">
          <template #prefix>
            <base-icon icon="i-fa-solid:magnifying-glass" />
          </template>
        </base-input>
      </div>
      <div class="flex gap-2 items-center">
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
              <th :key="key" v-if="column.isVisible">
                <div class="flex items-center gap-2 whitespace-nowrap">
                  <base-button v-if="isSortable(key)" size="xs" class="p-0!" @click="toggleSort(key)">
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
            <!-- One cell per visible column keeps the filters aligned -->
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
            <th v-if="columns['source']?.isVisible">
              <base-input v-model="filter.source" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['chart_of_account']?.isVisible">
              <choose-master-chart-of-account v-model="filter.chart_of_account_id" title="Choose Master Chart of Accounts" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['allocation']?.isVisible">
              <choose-master-allocation v-model="filter.allocation_id" title="Choose Master Allocations" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['description']?.isVisible">
              <base-input v-model="search.description" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['debit']?.isVisible">
              <base-input v-model="filter.debit" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['credit']?.isVisible">
              <base-input v-model="filter.credit" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['status']?.isVisible">
              <base-input v-model="filter.status" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
            <th v-if="columns['created_at']?.isVisible">
              <base-date-range-picker
                v-model:date_from="filter.date_from"
                v-model:date_to="filter.date_to"
                placeholder="Search..."
                :readonly="isLoading"
                border="none"
                paddingless
              />
            </th>
            <th v-if="columns['created_by']?.isVisible">
              <base-input v-model="filter.created_by" placeholder="Search..." :readonly="isLoading" border="none" paddingless />
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="isLoading">
            <td :colspan="countVisibleColumns">
              <p class="w-full h-32 flex items-center justify-center gap-2 text-center text-xl">
                <base-loader type="classic" sample="2" />
              </p>
            </td>
          </tr>

          <tr v-if="!isLoading && journals?.length === 0">
            <td :colspan="countVisibleColumns">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <template v-if="!isLoading && journals && journals.length > 0">
            <tr v-for="(journal, index) in journals" :key="journal._id" :class="shadedRows[index] ? 'bg-blue-50! dark:bg-slate-700!' : 'bg-white! dark:bg-slate-800!'">
              <td v-if="columns['date']?.isVisible" class="whitespace-nowrap">{{ formatDate(journal.date) }}</td>
              <td v-if="columns['source']?.isVisible" class="whitespace-nowrap">{{ journal.source?.code }}</td>
              <td v-if="columns['chart_of_account']?.isVisible" class="whitespace-nowrap">{{ journal.chart_of_account?.code }} - {{ journal.chart_of_account?.name }}</td>
              <td v-if="columns['allocation']?.isVisible" class="whitespace-nowrap">{{ journal.allocation?.code }} - {{ journal.allocation?.name }}</td>
              <td v-if="columns['description']?.isVisible">{{ journal.description }}</td>
              <td v-if="columns['debit']?.isVisible" class="text-right tabular-nums">{{ numberFormat(journal.debit) }}</td>
              <td v-if="columns['credit']?.isVisible" class="text-right tabular-nums">{{ numberFormat(journal.credit) }}</td>
              <td v-if="columns['status']?.isVisible">
                <base-badge v-if="journal.status" variant="filled" :color="statusColors[journal.status]" class="font-bold uppercase">
                  {{ journal.status }}
                </base-badge>
              </td>
              <td v-if="columns['created_at']?.isVisible" class="whitespace-nowrap">{{ formatDateTime(journal.created_at) }}</td>
              <td v-if="columns['created_by']?.isVisible" class="whitespace-nowrap">{{ journal.created_by?.name ?? '-' }}</td>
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
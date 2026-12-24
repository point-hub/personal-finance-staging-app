
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getFinanceAllocationReportsApi, type IFinanceAllocationReportData } from '@/api/finance/allocation-reports/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseFinanceAllocationReportOption {
  label: string;
  value: string;
}

withDefaults(defineProps<{
  disabled?: boolean;
  readonly?: boolean;
  border?: string;
  placeholder?: string;
  paddingless?: boolean;
}>(), {
  placeholder: 'Select',
});

const emit = defineEmits<{
  select: [option: IChooseFinanceAllocationReportOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const financeAllocationReports = ref<IFinanceAllocationReportData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseFinanceAllocationReportOption[]>(() =>
  financeAllocationReports.value.map((financeAllocationReport) => ({
    label: financeAllocationReport.name,
    value: financeAllocationReport._id,
  })),
);

const { create } = useAbortController();

const fetchFinanceAllocationReports = async () => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getFinanceAllocationReportsApi(
      {
        search: {
          name: search.value,
        },
        page: 1,
        page_size: 100,
      },
      signal,
    );

    financeAllocationReports.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load allocationreports', {
      color: 'danger',
    });
  } finally {
    if (!signal.aborted) {
      isLoading.value = false;
    }
  }
};

onMounted(fetchFinanceAllocationReports);

watchDebounced(
  search,
  () => fetchFinanceAllocationReports(),
  {
    debounce: 500,
    maxWait: 1000,
  },
);
</script>

<template>
  <base-choosen
    v-model="model"
    v-model:search="search"
    title="Finance AllocationReports"
    :placeholder="placeholder"
    :options="options"
    :errors="errors"
    :disabled="disabled || isLoading"
    :readonly="readonly"
    :paddingless="paddingless"
    :border="border"
    :is-loading="isLoading"
    @select="emit('select', $event)"
  />
</template>

<style scoped lang="postcss"></style>

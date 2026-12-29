
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getFinanceCashPaymentsApi, type IFinanceCashPaymentData } from '@/api/finance/cash-payments/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseFinanceCashPaymentOption {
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
  select: [option: IChooseFinanceCashPaymentOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const financeCashPayments = ref<IFinanceCashPaymentData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseFinanceCashPaymentOption[]>(() =>
  financeCashPayments.value.map((financeCashPayment) => ({
    label: financeCashPayment.code,
    value: financeCashPayment._id,
  })),
);

const { create } = useAbortController();

const fetchFinanceCashPayments = async () => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getFinanceCashPaymentsApi(
      {
        search: {
          name: search.value,
        },
        page: 1,
        page_size: 100,
      },
      signal,
    );

    financeCashPayments.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load cashpayments', {
      color: 'danger',
    });
  } finally {
    if (!signal.aborted) {
      isLoading.value = false;
    }
  }
};

onMounted(fetchFinanceCashPayments);

watchDebounced(
  search,
  () => fetchFinanceCashPayments(),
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
    title="Finance CashPayments"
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

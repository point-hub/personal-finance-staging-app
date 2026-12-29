
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getFinanceBankPaymentsApi, type IFinanceBankPaymentData } from '@/api/finance/bank-payments/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseFinanceBankPaymentOption {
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
  select: [option: IChooseFinanceBankPaymentOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const financeBankPayments = ref<IFinanceBankPaymentData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseFinanceBankPaymentOption[]>(() =>
  financeBankPayments.value.map((financeBankPayment) => ({
    label: financeBankPayment.code,
    value: financeBankPayment._id,
  })),
);

const { create } = useAbortController();

const fetchFinanceBankPayments = async () => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getFinanceBankPaymentsApi(
      {
        search: {
          name: search.value,
        },
        page: 1,
        page_size: 100,
      },
      signal,
    );

    financeBankPayments.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load bankpayments', {
      color: 'danger',
    });
  } finally {
    if (!signal.aborted) {
      isLoading.value = false;
    }
  }
};

onMounted(fetchFinanceBankPayments);

watchDebounced(
  search,
  () => fetchFinanceBankPayments(),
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
    title="Finance BankPayments"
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

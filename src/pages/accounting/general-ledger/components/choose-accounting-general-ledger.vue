
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getAccountingGeneralLedgersApi, type IAccountingGeneralLedgerData } from '@/api/accounting/general-ledgers/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseAccountingGeneralLedgerOption {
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
  select: [option: IChooseAccountingGeneralLedgerOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const accountingGeneralLedgers = ref<IAccountingGeneralLedgerData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseAccountingGeneralLedgerOption[]>(() =>
  accountingGeneralLedgers.value.map((accountingGeneralLedger) => ({
    label: accountingGeneralLedger.name,
    value: accountingGeneralLedger._id,
  })),
);

const { create } = useAbortController();

const fetchAccountingGeneralLedgers = async () => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getAccountingGeneralLedgersApi(
      {
        search: {
          name: search.value,
        },
        page: 1,
        page_size: 100,
      },
      signal,
    );

    accountingGeneralLedgers.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load generalledgers', {
      color: 'danger',
    });
  } finally {
    if (!signal.aborted) {
      isLoading.value = false;
    }
  }
};

onMounted(fetchAccountingGeneralLedgers);

watchDebounced(
  search,
  () => fetchAccountingGeneralLedgers(),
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
    title="Accounting GeneralLedgers"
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

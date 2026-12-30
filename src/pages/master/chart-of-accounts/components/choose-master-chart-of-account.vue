
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, ref, watch } from 'vue';

import { getMasterChartOfAccountsApi, type IMasterChartOfAccountData } from '@/api/master/chart-of-accounts/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseMasterChartOfAccountOption {
  label: string;
  value: string;
}

const props = withDefaults(defineProps<{
  disabled?: boolean;
  readonly?: boolean;
  border?: string;
  placeholder?: string;
  account_role?: string;
  paddingless?: boolean;
  is_postable?: boolean;
}>(), {
  placeholder: 'Select',
  is_postable: true,
});

const emit = defineEmits<{
  select: [option: IChooseMasterChartOfAccountOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const masterChartOfAccounts = ref<IMasterChartOfAccountData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseMasterChartOfAccountOption[]>(() =>
  masterChartOfAccounts.value.map((masterChartOfAccount) => ({
    label: `${masterChartOfAccount.code} - ${masterChartOfAccount.name}`,
    value: masterChartOfAccount._id,
  })),
);

const { create } = useAbortController();

const fetchMasterChartOfAccounts = async (_id?: string) => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getMasterChartOfAccountsApi(
      {
        filter: {
          _id,
          is_postable: props.is_postable,
          account_role: props.account_role,
        },
        search: {
          label: search.value,
        },
        sort: 'code',
        page: 1,
        page_size: 10,
      },
      signal,
    );

    masterChartOfAccounts.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load chartofaccounts', {
      color: 'danger',
    });
  } finally {
    if (!signal.aborted) {
      isLoading.value = false;
    }
  }
};

/** Ensures the initial options are loaded only once. */
let hasLoadedInitialOptions = false;

/**
 * If the model already has an ID (edit mode), only that account is fetched.
 * Otherwise, the default list is fetched.
 */
watch(
  model,
  async (_id) => {
    if (hasLoadedInitialOptions) return;
    hasLoadedInitialOptions = true;

    if (_id) await fetchMasterChartOfAccounts(_id);
    else await fetchMasterChartOfAccounts();
  },
  { immediate: true },
);

watchDebounced(
  search,
  () => fetchMasterChartOfAccounts(),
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
    title="Master Chart of Accounts"
    :placeholder="placeholder"
    :options="options"
    :errors="errors"
    :disabled="disabled"
    :readonly="readonly"
    :paddingless="paddingless"
    :border="border"
    :is-loading="isLoading"
    @select="emit('select', $event)"
  />
</template>

<style scoped lang="postcss"></style>

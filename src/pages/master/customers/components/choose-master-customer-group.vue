
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, ref, watch } from 'vue';

import { getMasterCustomerGroupsApi, type IMasterCustomerGroupData } from '@/api/master/customer-groups/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseMasterCustomerGroupOption {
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
  select: [option: IChooseMasterCustomerGroupOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const masterCustomers = ref<IMasterCustomerGroupData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseMasterCustomerGroupOption[]>(() =>
  masterCustomers.value.map((masterCustomer) => ({
    label: masterCustomer.name,
    value: masterCustomer._id,
  })),
);

const { create } = useAbortController();

const fetchMasterCustomerGroups = async (_id?: string) => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getMasterCustomerGroupsApi(
      {
        filter: {
          _id,
        },
        search: {
          name: search.value,
        },
        page: 1,
        page_size: 10,
      },
      signal,
    );

    masterCustomers.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load customers', {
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

    if (_id) await fetchMasterCustomerGroups(_id);
    else await fetchMasterCustomerGroups();
  },
  { immediate: true },
);

watchDebounced(
  search,
  () => fetchMasterCustomerGroups(),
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
    title="Master Customer Groups"
    :placeholder="placeholder"
    :options="options"
    :errors="errors"
    :readonly="readonly"
    :paddingless="paddingless"
    :border="border"
    :is-loading="isLoading"
    @select="emit('select', $event)"
  />
</template>

<style scoped lang="postcss"></style>

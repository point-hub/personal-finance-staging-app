
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getMasterCustomersApi, type IMasterCustomerData } from '@/api/master/customers/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseMasterCustomerOption {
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
  select: [option: IChooseMasterCustomerOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const masterCustomers = ref<IMasterCustomerData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseMasterCustomerOption[]>(() =>
  masterCustomers.value.map((masterCustomer) => ({
    label: masterCustomer.name,
    value: masterCustomer._id,
  })),
);

const { create } = useAbortController();

const fetchMasterCustomers = async () => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getMasterCustomersApi(
      {
        search: {
          name: search.value,
        },
        page: 1,
        page_size: 100,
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

onMounted(fetchMasterCustomers);

watchDebounced(
  search,
  () => fetchMasterCustomers(),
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
    title="Master Customers"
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

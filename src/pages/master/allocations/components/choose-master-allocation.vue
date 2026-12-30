
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, ref, watch } from 'vue';

import { getMasterAllocationsApi, type IMasterAllocationData } from '@/api/master/allocations/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseMasterAllocationOption {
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
  select: [option: IChooseMasterAllocationOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const masterAllocations = ref<IMasterAllocationData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseMasterAllocationOption[]>(() =>
  masterAllocations.value.map((masterAllocation) => ({
    label: masterAllocation.code + ' - ' + masterAllocation.name,
    value: masterAllocation._id,
  })),
);

const { create } = useAbortController();

const fetchMasterAllocations = async (_id?: string) => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getMasterAllocationsApi(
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

    masterAllocations.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load allocations', {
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
  async (id) => {
    if (hasLoadedInitialOptions) return;
    hasLoadedInitialOptions = true;

    if (id) await fetchMasterAllocations(id);
    else await fetchMasterAllocations();
  },
  { immediate: true },
);

watchDebounced(
  search,
  () => fetchMasterAllocations(),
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
    title="Master Allocations"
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

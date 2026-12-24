
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getMasterSupplierGroupsApi, type IMasterSupplierGroupData } from '@/api/master/supplier-groups/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseMasterSupplierGroupOption {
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
  select: [option: IChooseMasterSupplierGroupOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const masterSupplierGroups = ref<IMasterSupplierGroupData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseMasterSupplierGroupOption[]>(() =>
  masterSupplierGroups.value.map((masterSupplierGroup) => ({
    label: masterSupplierGroup.name,
    value: masterSupplierGroup._id,
  })),
);

const { create } = useAbortController();

const fetchMasterSupplierGroups = async () => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getMasterSupplierGroupsApi(
      {
        search: {
          name: search.value,
        },
        page: 1,
        page_size: 100,
      },
      signal,
    );

    masterSupplierGroups.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load suppliergroups', {
      color: 'danger',
    });
  } finally {
    if (!signal.aborted) {
      isLoading.value = false;
    }
  }
};

onMounted(fetchMasterSupplierGroups);

watchDebounced(
  search,
  () => fetchMasterSupplierGroups(),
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
    title="Master SupplierGroups"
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

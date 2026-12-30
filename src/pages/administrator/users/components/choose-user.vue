
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, ref, watch } from 'vue';

import { getUsersApi, type IUserData } from '@/api/administrator/users/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseUserOption {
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
  select: [option: IChooseUserOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const users = ref<IUserData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseUserOption[]>(() =>
  users.value.map((user) => ({
    label: user.username,
    value: user._id,
  })),
);

const { create } = useAbortController();

const fetchUsers = async (_id?: string) => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getUsersApi(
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

    users.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load users', {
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

    if (_id) await fetchUsers(_id);
    else await fetchUsers();
  },
  { immediate: true },
);

watchDebounced(
  search,
  () => fetchUsers(),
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
    title="Users"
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

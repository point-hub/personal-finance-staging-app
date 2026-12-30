
<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref, watch } from 'vue';

import { getRolesApi, type IRoleData } from '@/api/administrator/roles/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

export interface IChooseRoleOption {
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
  select: [option: IChooseRoleOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const roles = ref<IRoleData[]>([]);
const isLoading = ref(false);

const options = computed<IChooseRoleOption[]>(() =>
  roles.value.map((role) => ({
    label: role.name,
    value: role._id,
  })),
);

const { create } = useAbortController();

const fetchRoles = async (_id?: string) => {
  const signal = create();

  try {
    isLoading.value = true;

    const response = await getRolesApi(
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

    roles.value = response.data;
  } catch (error) {
    if (isRequestCanceled(error)) return;

    const errorResponse = handleError(error);

    toast(errorResponse.message ?? 'Failed to load roles', {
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

    if (_id) await fetchRoles(_id);
    else await fetchRoles();
  },
  { immediate: true },
);

watchDebounced(
  search,
  () => fetchRoles(),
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
    title="Roles"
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

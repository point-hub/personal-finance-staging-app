<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getMasterCustomersApi, type IMasterCustomerData } from '@/api/master/customers/get.api';
import { getMasterSuppliersApi, type IMasterSupplierData } from '@/api/master/suppliers/get.api';
import { useAbortController } from '@/composables/use-abort-controller';
import { toast } from '@/toast';
import { handleError, isRequestCanceled } from '@/utils/api';

type ContactType = 'customer' | 'supplier';

export interface IChooseMasterContactOption {
  label: string;
  value: string;
  type: ContactType;
}

withDefaults(defineProps<{
  disabled?: boolean;
  readonly?: boolean;
  border?: string;
  placeholder?: string;
  paddingless?: boolean;
}>(), {
  placeholder: 'Choose',
});

const emit = defineEmits<{
  select: [option: IChooseMasterContactOption | undefined];
}>();

const model = defineModel<string | null>();
const errors = defineModel<string[]>('errors');
const search = defineModel<string>('search', { default: '' });

const customers = ref<IMasterCustomerData[]>([]);
const suppliers = ref<IMasterSupplierData[]>([]);
const isLoading = ref(false);

const toOptions = (
  contacts: { _id: string; code: string, name: string }[],
  type: ContactType,
): IChooseMasterContactOption[] =>
  contacts.map(({ _id, code, name }) => ({ label: code + ' - ' + name, value: _id, type }));

// One list, sorted A-Z regardless of type
const options = computed(() =>
  [
    ...toOptions(customers.value, 'customer'),
    ...toOptions(suppliers.value, 'supplier'),
  ].sort((a, b) => a.label.localeCompare(b.label)),
);

const { create } = useAbortController();

const showError = (error: unknown, fallback: string) => {
  if (isRequestCanceled(error)) return;
  toast(handleError(error).message ?? fallback, { color: 'danger' });
};

const fetchContacts = async () => {
  const signal = create();
  const params = { search: { name: search.value }, page: 1, page_size: 100 };

  isLoading.value = true;

  // One request failing should not hide the other list
  const [customerResult, supplierResult] = await Promise.allSettled([
    getMasterCustomersApi(params, signal),
    getMasterSuppliersApi(params, signal),
  ]);

  // A newer search has replaced this one
  if (signal.aborted) return;

  if (customerResult.status === 'fulfilled') {
    customers.value = customerResult.value.data;
  } else {
    customers.value = [];
    showError(customerResult.reason, 'Failed to load customers');
  }

  if (supplierResult.status === 'fulfilled') {
    suppliers.value = supplierResult.value.data;
  } else {
    suppliers.value = [];
    showError(supplierResult.reason, 'Failed to load suppliers');
  }

  isLoading.value = false;
};

onMounted(fetchContacts);

watchDebounced(search, fetchContacts, { debounce: 500, maxWait: 1000 });

const typeBadgeClass = (type: ContactType) =>
  type === 'supplier'
    ? 'bg-orange-100 text-orange-800'
    : 'bg-blue-100 text-blue-800';
</script>

<template>
  <base-choosen
    v-model="model"
    v-model:search="search"
    :placeholder="placeholder"
    :options="options"
    :errors="errors"
    :disabled="disabled"
    :readonly="readonly"
    :paddingless="paddingless"
    :border="border"
    :is-loading="isLoading"
    @select="emit('select', $event)"
  >
    <template #option="{ option }">
      <div class="w-full">
        <div class="flex items-center gap-3">
          <base-icon icon="i-fa-duotone:user" class="shrink-0 w-3 h-3 text-blue-900 dark:text-blue-300" />

          <div class="min-w-0 flex-1 text-sm font-semibold text-gray-900 dark:text-slate-100">
            {{ option.label }}
          </div>

          <span
            class="shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize"
            :class="typeBadgeClass(option.type)"
          >
            {{ option.type }}
          </span>
        </div>
      </div>
    </template>

    <template #empty="{ search }">
      <div class="px-4 py-6 text-center text-sm text-gray-500 dark:text-slate-400">
        Contact not found "{{ search }}".
      </div>
    </template>
  </base-choosen>
</template>
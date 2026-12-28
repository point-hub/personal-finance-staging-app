<script setup lang="ts">
import { computed } from 'vue';

import type { IMasterChartOfAccountResponse } from '@/api/master/chart-of-accounts/find-by-id.api';

const props = defineProps<{
  data?: IMasterChartOfAccountResponse
  parentName?: string
  subledgerName?: string
}>();

const normalBalanceOptions = [
  { name: 'Debit', value: 'debit' },
  { name: 'Credit', value: 'credit' },
];

const selectedNormalBalance = computed(() =>
  normalBalanceOptions.find((option) => option.value === props.data?.normal_balance),
);

const accountRoleLabels: Record<string, string> = {
  cash: 'Cash',
  bank: 'Bank',
};

const accountRole = computed(() => {
  const role = props.data?.account_role;
  return role ? (accountRoleLabels[role] ?? role) : '-';
});
</script>

<template>
  <base-card title="Master Chart of Account">
    <div class="flex flex-col gap-4">
      <base-input layout="horizontal" label="Parent" readonly :model-value="`${data?.parent?.code} - ${data?.parent?.name}`" border="full" />
      <base-input layout="horizontal" label="Code" readonly :model-value="data?.code" border="full" />
      <base-input layout="horizontal" label="Name" readonly :model-value="data?.name" border="full" />

      <base-radio
        :model-value="selectedNormalBalance"
        label="Normal Balance"
        layout="horizontal"
        :options="normalBalanceOptions"
        disabled
      >
        <template v-slot="{ checked, option }">
          <div
            :class="checked
              ? 'bg-blue-700 border-blue-700! text-white'
              : 'bg-white dark:bg-slate-700 dark:text-white text-slate-900 border-slate-300! dark:border-slate-600!'"
            class="w-full border py-1 px-3 flex space-x-1 items-center justify-between"
          >
            <base-icon class="shrink-0" :icon="checked ? 'i-fa-solid:square-check' : 'i-fa-thin:square'" />
            <div class="text-base font-semibold">{{ option.name }}</div>
          </div>
        </template>
      </base-radio>

      <base-input layout="horizontal" label="Account Role" readonly :model-value="accountRole" border="full" />
      <base-input layout="horizontal" label="Subledger" readonly :model-value="subledgerName" border="full" />

      <base-checkbox
        :model-value="!!data?.is_private"
        label="Private"
        layout="horizontal"
        disabled
      />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>
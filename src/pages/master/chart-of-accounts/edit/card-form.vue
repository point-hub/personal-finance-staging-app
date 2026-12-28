<script setup lang="ts">
import { computed, ref } from 'vue';

import { type IForm, type IFormError } from './form';

defineProps<{
  parent?: {
    code: string
    name: string
  }
  isSaving?: boolean
}>();

const data = defineModel<IForm>('data', { required: true });
const errors = defineModel<IFormError>('errors', { required: true });

const normalBalanceOptions = [
  { name: 'Debit', value: 'debit' as const },
  { name: 'Credit', value: 'credit' as const },
];

/** Maps the radio's selected option to the stored `normal_balance` value. */
const selectedNormalBalance = computed({
  get: () => normalBalanceOptions.find((option) => option.value === data.value.normal_balance),
  set: (option) => {
    data.value.normal_balance = option?.value;
  },
});

const accountRoleOptions = ref([
  { label: 'Cash', value: 'cash' },
  { label: 'Bank', value: 'bank' },
]);

const subledgerOptions = ref<{ label: string; value: string }[]>([]);
</script>

<template>
  <base-card title="Master Chart of Account">
    <div class="flex flex-1 flex-col gap-4">
      <base-input layout="horizontal" label="Parent" :model-value="`${parent?.code} - ${parent?.name}`" disabled />
      <base-input layout="horizontal" label="Code" required v-model="data.code" :errors="errors.code" :disabled="isSaving" />
      <base-input layout="horizontal" label="Name" required v-model="data.name" :errors="errors.name" :disabled="isSaving" />

      <base-radio
        v-model="selectedNormalBalance"
        required
        label="Normal Balance"
        layout="horizontal"
        :options="normalBalanceOptions"
        :errors="errors.normal_balance"
        :disabled="isSaving"
      >
        <template v-slot="{ checked, option }">
          <div class="w-full cursor-pointer">
            <div
              :class="[
                checked
                  ? 'bg-blue-700 border-blue-700! text-white'
                  : 'bg-white dark:bg-slate-700 dark:text-white text-slate-900 border-slate-300! dark:border-slate-600!'
              ]"
              class="border py-1 px-3"
            >
              <div class="w-full flex space-x-1 items-center justify-between">
                <base-icon class="shrink-0" :icon="checked ? 'i-fa-solid:square-check' : 'i-fa-thin:square'" />
                <div class="text-base font-semibold">{{ option.name }}</div>
              </div>
            </div>
          </div>
        </template>
      </base-radio>

      <base-select
        v-model="data.account_role"
        label="Account Role"
        placeholder="Select"
        :options="accountRoleOptions"
        :errors="errors.account_role"
        :disabled="isSaving"
      />
      <base-select
        v-model="data.subledger"
        label="Subledger"
        placeholder="Select"
        :options="subledgerOptions"
        :errors="errors.subledger"
        :disabled="isSaving"
      />
      <base-checkbox
        v-model="data.is_private"
        label="Private"
        layout="horizontal"
        :helpers="['Only users with permission to manage private accounts can edit this.']"
        :disabled="isSaving"
      />
    </div>
  </base-card>
</template>
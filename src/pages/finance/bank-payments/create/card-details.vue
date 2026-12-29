<script setup lang="ts">
import { onMounted, watch } from 'vue';

import ChooseMasterAllocation from '@/pages/master/allocations/components/choose-master-allocation.vue';
import ChooseMasterChartOfAccount from '@/pages/master/chart-of-accounts/components/choose-master-chart-of-account.vue';
import { generateToken } from '@/utils/token';

import { type IForm, type IFormError } from './form';

const data = defineModel<IForm>('data', { required: true });
const errors = defineModel<IFormError>('errors', { required: true });
const isSaving = defineModel<boolean>('isSaving', { default: false });

watch(
  () => data.value.details.reduce((sum, row) => sum + (row.amount ?? 0), 0),
  (total) => {
    if (data.value.type === 'pay') {
      data.value.disbursed = total;
    } else if (data.value.type === 'receive') {
      data.value.received = total;
    }
  },
  { immediate: true },
);

const addRow = () => {
  data.value.details.push({
    row_id: generateToken(),
    account_id: '',
    allocation_id: '',
    description: '',
    amount: 0,
  });
};

/* Row errors are keyed by position, so they are stale once a row is removed */
const clearRowErrors = () => {
  Object.keys(errors.value)
    .filter(key => key.startsWith('details.'))
    .forEach(key => delete errors.value[key as keyof IFormError]);
};

const removeRow = (rowId: string) => {
  data.value.details = data.value.details.filter(row => row.row_id !== rowId);
  clearRowErrors();
};

onMounted(() => {
  if (!data.value.details.length) addRow();
});
</script>

<template>
  <base-card title="Details">
    <div class="flex flex-col gap-2">
      <base-table>
        <thead>
          <tr>
            <th class="text-left min-w-56">Offset Account</th>
            <th class="text-left min-w-44">Allocation</th>
            <th class="text-left min-w-56">Description</th>
            <th class="text-right min-w-40">Amount</th>
            <th class="w-1"></th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, index) in data.details" :key="row.row_id" class="align-top">
            <td>
              <choose-master-chart-of-account v-model="row.account_id" v-model:errors="errors[`details.${index}.account_id`]" :disabled="isSaving" />
            </td>
            <td>
              <choose-master-allocation v-model="row.allocation_id" v-model:errors="errors[`details.${index}.allocation_id`]" :disabled="isSaving" />
            </td>
            <td>
              <base-input v-model="row.description" v-model:errors="errors[`details.${index}.description`]" :readonly="isSaving" placeholder="Description" />
            </td>
            <td>
              <base-input-number v-model="row.amount" v-model:errors="errors[`details.${index}.amount`]" align="right" :readonly="isSaving" allow-negative />
            </td>
            <td>
              <base-button type="button" variant="text" color="danger" aria-label="Remove row" :disabled="isSaving" @click="removeRow(row.row_id)">
                <base-icon icon="i-fa-solid:trash" />
              </base-button>
            </td>
          </tr>

          <tr v-if="!data.details.length">
            <td colspan="5" class="py-6 text-center text-slate-500">
              No details yet.
            </td>
          </tr>
        </tbody>

        <tfoot>
          <tr class="font-bold">
            <td colspan="3" class="text-right">TOTAL AMOUNT</td>
            <td class="text-right tabular-nums whitespace-nowrap">
              <base-input-number v-if="data.type === 'pay'" align="right" :model-value="data.disbursed" :errors="errors.disbursed" disabled allow-negative />
              <base-input-number v-if="data.type === 'receive'" align="right" :model-value="data.received" :errors="errors.received" disabled allow-negative />
            </td>
            <td></td>
          </tr>
        </tfoot>
      </base-table>

      <div>
        <base-button type="button" color="primary" size="xs" :disabled="isSaving" @click="addRow">
          <base-icon icon="i-lucide:square-plus" /> ADD
        </base-button>
      </div>
    </div>
    <p v-for="message in errors.details" :key="message" class="text-sm text-red-600">
      {{ message }}
    </p>
  </base-card>
</template>
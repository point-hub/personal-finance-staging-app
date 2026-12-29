<script setup lang="ts">
import { computed } from 'vue';

import ChooseMasterAllocation from '@/pages/master/allocations/components/choose-master-allocation.vue';
import ChooseMasterChartOfAccount from '@/pages/master/chart-of-accounts/components/choose-master-chart-of-account.vue';

import { type IForm, type IFormError, type IPaymentDetail } from './form';

const data = defineModel<IForm>('data', { required: true });
const errors = defineModel<IFormError>('errors', { required: true });
const isSaving = defineModel<boolean>('isSaving', { default: false });

const total = computed(() =>
  data.value.details.reduce((sum, row) => sum + (row.amount ?? 0), 0),
);

const addRow = () => {
  data.value.details.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    account_id: null,
    allocation_id: null,
    description: '',
    amount: null,
  });
};

const removeRow = (id: string) => {
  data.value.details = data.value.details.filter(row => row.id !== id);
};

const setAmount = (row: IPaymentDetail, value: string | number) => {
  row.amount = value === '' ? null : Number(value);
};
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
          <tr v-for="row in data.details" :key="row.id">
            <td>
              <choose-master-chart-of-account v-model="data.cash_account_id" @select="(selected: any) => { data.contact_type = selected?.type }" :errors="errors.cash_account_id" :disabled="isSaving" />
            </td>
            <td>
              <choose-master-allocation v-model="data.cash_account_id" @select="(selected: any) => { data.contact_type = selected?.type }" :errors="errors.cash_account_id" :disabled="isSaving" />
            </td>
            <td>
              <base-input v-model="row.description" :readonly="isSaving" placeholder="Description" />
            </td>
            <td>
              <base-input-number
                align="right"
                :readonly="isSaving"
                v-model="row.amount"
              />
            </td>
            <td>
              <base-button type="button" variant="text" color="danger" aria-label="Remove row" :disabled="isSaving" @click="removeRow(row.id)">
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
            <td colspan="3" class="text-right">Total</td>
            <td class="text-right tabular-nums whitespace-nowrap">
              <base-input-number
                align="right"
                placeholder="0"
                :readonly="isSaving"
                :model-value="total"
                disabled
              />
            </td>
            <td></td>
          </tr>
        </tfoot>
      </base-table>

      <div>
        <base-button type="button" color="primary" size="xs" :disabled="isSaving" @click="addRow">
          <base-icon icon="i-lucide:square-plus" /> Add row
        </base-button>
      </div>
    </div>
    <p v-for="message in errors.details" :key="message" class="text-sm text-red-600">
      {{ message }}
    </p>
  </base-card>
</template>
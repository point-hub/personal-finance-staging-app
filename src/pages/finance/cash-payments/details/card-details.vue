<script setup lang="ts">
import { numberFormat } from '@point-hub/js-utils';

import type { IFinanceCashPaymentResponse } from '@/api/finance/cash-payments/find-by-id.api';

defineProps<{
  data?: IFinanceCashPaymentResponse,
}>();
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
          </tr>
        </thead>

        <tbody>
          <tr v-for="row in data?.details" :key="row.row_id" class="align-top">
            <td>
              {{ row.account?.code }} - {{ row.account?.name }}
            </td>
            <td>
              {{ row.allocation?.code }} - {{ row.allocation?.name }}
            </td>
            <td>
              {{ row.description }}
            </td>
            <td class="text-right">
              {{ numberFormat(row.amount ?? 0) }}
            </td>
          </tr>

          <tr v-if="!data?.details?.length">
            <td colspan="4" class="py-6 text-center text-slate-500">
              No details yet.
            </td>
          </tr>
        </tbody>

        <tfoot>
          <tr class="font-bold">
            <td colspan="3" class="text-right">TOTAL AMOUNT</td>
            <td class="text-right tabular-nums whitespace-nowrap">
              <template v-if="data?.type === 'pay'">{{ numberFormat(data?.disbursed) }}</template>
              <template v-if="data?.type === 'receive'">{{ numberFormat(data?.received) }}</template>
            </td>
            <td></td>
          </tr>
        </tfoot>
      </base-table>
    </div>
  </base-card>
</template>
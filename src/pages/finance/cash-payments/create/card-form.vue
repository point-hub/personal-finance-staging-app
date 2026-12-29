<script setup lang="ts">
import SelectContacts from '@/components/select-contacts.vue';
import SelectMasterChartOfAccount from '@/pages/master/chart-of-accounts/components/select-master-chart-of-account.vue';

import { type IForm, type IFormError } from './form';

defineProps<{
  isSaving?: boolean
}>();

const data = defineModel<Partial<IForm>>('data', { required: true });
const errors = defineModel<Partial<IFormError>>('errors', { required: true });
</script>

<template>
  <base-card title="Finance Cash Payment">
    <div class="flex flex-col gap-4 my-5">
      <select-contacts layout="horizontal" label="Paid To" v-model="data.cash_account_id" @select="(selected) => { data.contact_type = selected?.type }" :errors="errors.cash_account_id" :disabled="isSaving" />
      <select-master-chart-of-account layout="horizontal" label="Source Account" v-model="data.cash_account_id" @select="(selected: any) => { data.contact_type = selected?.type }" :errors="errors.cash_account_id" :disabled="isSaving" account_role="cash" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

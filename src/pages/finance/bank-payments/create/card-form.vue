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
  <base-card title="Finance Bank Payment">
    <div class="flex flex-col gap-4 my-5">
      <base-datepicker layout="horizontal" label="Date" v-model="data.date" :errors="errors.date" :disabled="isSaving" />
      <base-input layout="horizontal" label="Code" v-model="data.code" :errors="errors.code" disabled />
      <select-contacts layout="horizontal" label="Paid To" v-model="data.contact_id" @select="(selected) => { data.contact_type = selected?.type }" :errors="errors.contact_id" :disabled="isSaving" />
      <select-master-chart-of-account layout="horizontal" label="Source Account" v-model="data.bank_account_id" :errors="errors.bank_account_id" :disabled="isSaving" account_role="bank" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

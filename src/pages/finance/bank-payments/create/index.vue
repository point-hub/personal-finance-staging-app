<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findByNameCounterApi } from '@/api/counters/find-by-name.api.ts';
import { createFinanceBankPaymentApi } from '@/api/finance/bank-payments/create.api.ts';
import router from '@/router';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { formatDate } from '@/utils/date.ts';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardDetails from './card-details.vue';
import CardForm from './card-form.vue';
import CardNotes from './card-notes.vue';
import { useForm } from './form.ts';

const COUNTER_NAMES: Record<string, string> = {
  pay: 'finance_bank_payments_out',
  receive: 'finance_bank_payments_in',
};

const route = useRoute();
const form = useForm();
const isSaving = ref(false);
const isReady = ref(false);
const idempotencyKey = newIdempotencyKey();

const showError = (error: unknown) => {
  const errorResponse = handleError(error);
  if (errorResponse.errors) {
    form.setErrors(errorResponse.errors);
  }
  toast(errorResponse.message ?? 'Something went wrong', {
    lists: errorResponse.lists,
    color: 'danger',
  });
};

onMounted(async () => {
  const paymentType = COUNTER_NAMES[String(route.query.type)];
  if (!paymentType) {
    await router.replace('/finance/bank-payments');
    return;
  }

  form.data.type = route.query.type?.toString();
  form.data.date = formatDate(new Date());

  try {
    const counter = await findByNameCounterApi(paymentType);
    form.data.code = counter.value;
    isReady.value = true;
  } catch (error) {
    showError(error);
  }
});

const save = async () => {
  if (!isReady.value || isSaving.value) return;

  try {
    isSaving.value = true;
    const response = await createFinanceBankPaymentApi(form.data, idempotencyKey);
    if (!response?.inserted_id) {
      toast('Create failed', { color: 'danger' });
      return;
    }
    toast('Create success', { color: 'success' });
    await router.push(`/finance/bank-payments/${response.inserted_id}`);
  } catch (error) {
    showError(error);
  } finally {
    isSaving.value = false;
  }
};
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs />
    <card-form v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-details v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-notes v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <div class="flex gap-2">
      <base-button class="flex-1" color="primary" :is-loading="isSaving" :disabled="!isReady || isSaving" @click="save">
        Save
      </base-button>
    </div>
  </div>
</template>
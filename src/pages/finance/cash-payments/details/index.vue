<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findFinanceCashPaymentApi, type IFinanceCashPaymentResponse } from '@/api/finance/cash-payments/find-by-id.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import StatusBanner from '@/components/status-banner.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import CardActions from '../components/card-actions.vue';
import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardDetails from './card-details.vue';
import CardForm from './card-form.vue';
import CardNotes from './card-notes.vue';

const route = useRoute();
const form = ref<IFinanceCashPaymentResponse>();

const isLoading = ref(false);

onMounted(async () => {
  try {
    isLoading.value = true;
    const response = await findFinanceCashPaymentApi(route.params.id.toString());
    if (response) {
      form.value = response;
    }
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  } finally {
    isLoading.value = false;
  }
});

const onArchived = async () => {
  if(form.value) form.value.is_archived = true;
};

const onRestored = async () => {
  if(form.value) form.value.is_archived = false;
};
</script>

<template>
  <app-container :is-loading="isLoading">
    <card-breadcrumbs :identifier="form?.code" />

    <card-actions v-model:data="form" @restored="onRestored" @archived="onArchived" />

    <status-banner v-if="form?.is_archived" status-type="danger" message="This data has been archived." />

    <base-card v-if="!form?._id">
      Data Not Found
    </base-card>
    <template v-else>
      <card-form v-model:data="form" />
      <card-details v-model:data="form" />
      <card-notes v-model:data="form" />
    </template>
  </app-container>
</template>

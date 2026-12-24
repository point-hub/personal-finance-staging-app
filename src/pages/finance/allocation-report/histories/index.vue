<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findFinanceAllocationReportApi, type IFinanceAllocationReportResponse } from '@/api/finance/allocation-reports/find-by-id.api.ts';
import AppContainer from '@/components/app-layouts/app-container.vue';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const form = ref<IFinanceAllocationReportResponse>();

const isLoading = ref(false);

onMounted(async () => {
  try {
    isLoading.value = true;
    const response = await findFinanceAllocationReportApi(route.params.id.toString());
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
</script>

<template>
  <app-container :is-loading="isLoading">
    <card-breadcrumbs :identifier="form?.code" />
    <card-table />
  </app-container>
</template>

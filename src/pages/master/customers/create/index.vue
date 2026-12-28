<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { findByNameCounterApi } from '@/api/counters/find-by-name.api.ts';
import { createMasterCustomerApi } from '@/api/master/customers/create.api.ts';
import router from '@/router';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { newIdempotencyKey } from '@/utils/idempotency.ts';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardForm from './card-form.vue';
import CardGroup from './card-group.vue';
import CardNotes from './card-notes.vue';
import { useForm } from './form.ts';

const form = useForm();
const isSaving = ref(false);
const idempotencyKey = newIdempotencyKey();

onMounted(async () => {
  const counter = await findByNameCounterApi('master_customers');
  form.data.code = counter.value;
});

const save = async () => {
  try {
    isSaving.value = true;
    const response = await createMasterCustomerApi(form.data, idempotencyKey);
    if (response?.inserted_id) {
      toast('Create success', { color: 'success' });
      await router.push(`/master/customers/${response.inserted_id}`);
    }
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  } finally {
    isSaving.value = false;
  }
};
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs />
    <card-form v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-group v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <card-notes v-model:data="form.data" v-model:errors="form.errors" v-model:is-saving="isSaving" />
    <div class="flex gap-2">
      <base-button class="flex-1" :is-loading="isSaving" color="primary" @click="save">Save</base-button>
    </div>
  </div>
</template>

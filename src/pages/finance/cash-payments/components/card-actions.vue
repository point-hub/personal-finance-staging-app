<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveFinanceCashPaymentApi } from '@/api/finance/cash-payments/archive.api';
import { deleteFinanceCashPaymentApi } from '@/api/finance/cash-payments/delete.api';
import type { IFinanceCashPaymentResponse } from '@/api/finance/cash-payments/find-by-id.api';
import { restoreFinanceCashPaymentApi } from '@/api/finance/cash-payments/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const financeCashPayment = defineModel<IFinanceCashPaymentResponse>('data');

/**
 * Opens the archive confirmation modal for a specific financeCashPayment.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: financeCashPayment.value?._id,
    label: financeCashPayment.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current financeCashPayment.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: financeCashPayment.value?._id,
    label: financeCashPayment.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current financeCashPayment.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: financeCashPayment.value?._id,
    label: financeCashPayment.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/finance/cash-payments');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Finance Cash Payments"
    :api="archiveFinanceCashPaymentApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Finance Cash Payments"
    :api="restoreFinanceCashPaymentApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Finance Cash Payments"
    :api="deleteFinanceCashPaymentApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('finance:cash-payments:create')" :to="`/finance/cash-payments/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('finance:cash-payments:update') && financeCashPayment?._id" :to="`/finance/cash-payments/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('finance:cash-payments:module')" :to="`/finance/cash-payments/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/finance/cash-payments/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('finance:cash-payments:delete') && financeCashPayment?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('finance:cash-payments:update') && financeCashPayment?._id && !financeCashPayment.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('finance:cash-payments:update') && financeCashPayment?._id && financeCashPayment.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

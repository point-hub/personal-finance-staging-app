<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveFinanceBankReportApi } from '@/api/finance/bank-reports/archive.api';
import { deleteFinanceBankReportApi } from '@/api/finance/bank-reports/delete.api';
import type { IFinanceBankReportResponse } from '@/api/finance/bank-reports/find-by-id.api';
import { restoreFinanceBankReportApi } from '@/api/finance/bank-reports/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const financeBankReport = defineModel<IFinanceBankReportResponse>('data');

/**
 * Opens the archive confirmation modal for a specific financeBankReport.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: financeBankReport.value?._id,
    label: financeBankReport.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current financeBankReport.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: financeBankReport.value?._id,
    label: financeBankReport.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current financeBankReport.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: financeBankReport.value?._id,
    label: financeBankReport.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/finance/bank-reports');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Finance Bank Reports"
    :api="archiveFinanceBankReportApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Finance Bank Reports"
    :api="restoreFinanceBankReportApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Finance Bank Reports"
    :api="deleteFinanceBankReportApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('finance:bank-reports:create')" :to="`/finance/bank-reports/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('finance:bank-reports:update') && financeBankReport?._id" :to="`/finance/bank-reports/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('finance:bank-reports:module')" :to="`/finance/bank-reports/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/finance/bank-reports/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('finance:bank-reports:delete') && financeBankReport?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('finance:bank-reports:update') && financeBankReport?._id && !financeBankReport.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('finance:bank-reports:update') && financeBankReport?._id && financeBankReport.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

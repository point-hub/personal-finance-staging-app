<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveFinanceAllocationReportApi } from '@/api/finance/allocation-report/archive.api';
import { deleteFinanceAllocationReportApi } from '@/api/finance/allocation-report/delete.api';
import type { IFinanceAllocationReportResponse } from '@/api/finance/allocation-report/find-by-id.api';
import { restoreFinanceAllocationReportApi } from '@/api/finance/allocation-report/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const financeAllocationReport = defineModel<IFinanceAllocationReportResponse>('data');

/**
 * Opens the archive confirmation modal for a specific financeAllocationReport.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: financeAllocationReport.value?._id,
    label: financeAllocationReport.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current financeAllocationReport.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: financeAllocationReport.value?._id,
    label: financeAllocationReport.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current financeAllocationReport.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: financeAllocationReport.value?._id,
    label: financeAllocationReport.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/finance/allocation-report');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Finance Allocation Reports"
    :api="archiveFinanceAllocationReportApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Finance Allocation Reports"
    :api="restoreFinanceAllocationReportApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Finance Allocation Reports"
    :api="deleteFinanceAllocationReportApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('finance:allocation-report:create')" :to="`/finance/allocation-report/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('finance:allocation-report:update') && financeAllocationReport?._id" :to="`/finance/allocation-report/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('finance:allocation-report:module')" :to="`/finance/allocation-report/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/finance/allocation-report/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('finance:allocation-report:delete') && financeAllocationReport?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('finance:allocation-report:update') && financeAllocationReport?._id && !financeAllocationReport.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('finance:allocation-report:update') && financeAllocationReport?._id && financeAllocationReport.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

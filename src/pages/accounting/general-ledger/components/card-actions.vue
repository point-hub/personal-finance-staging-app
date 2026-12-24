<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveAccountingGeneralLedgerApi } from '@/api/accounting/general-ledgers/archive.api';
import { deleteAccountingGeneralLedgerApi } from '@/api/accounting/general-ledgers/delete.api';
import type { IAccountingGeneralLedgerResponse } from '@/api/accounting/general-ledgers/find-by-id.api';
import { restoreAccountingGeneralLedgerApi } from '@/api/accounting/general-ledgers/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const accountingGeneralLedger = defineModel<IAccountingGeneralLedgerResponse>('data');

/**
 * Opens the archive confirmation modal for a specific accountingGeneralLedger.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: accountingGeneralLedger.value?._id,
    label: accountingGeneralLedger.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current accountingGeneralLedger.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: accountingGeneralLedger.value?._id,
    label: accountingGeneralLedger.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current accountingGeneralLedger.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: accountingGeneralLedger.value?._id,
    label: accountingGeneralLedger.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/accounting/general-ledgers');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Accounting General Ledgers"
    :api="archiveAccountingGeneralLedgerApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Accounting General Ledgers"
    :api="restoreAccountingGeneralLedgerApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Accounting General Ledgers"
    :api="deleteAccountingGeneralLedgerApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('accounting:general-ledgers:create')" :to="`/accounting/general-ledgers/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('accounting:general-ledgers:update') && accountingGeneralLedger?._id" :to="`/accounting/general-ledgers/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('accounting:general-ledgers:module')" :to="`/accounting/general-ledgers/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/accounting/general-ledgers/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('accounting:general-ledgers:delete') && accountingGeneralLedger?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('accounting:general-ledgers:update') && accountingGeneralLedger?._id && !accountingGeneralLedger.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('accounting:general-ledgers:update') && accountingGeneralLedger?._id && accountingGeneralLedger.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

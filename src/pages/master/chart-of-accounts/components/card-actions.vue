<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/archive.api';
import { deleteMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/delete.api';
import type { IMasterChartOfAccountResponse } from '@/api/master/chart-of-accounts/find-by-id.api';
import { restoreMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const masterChartOfAccount = defineModel<IMasterChartOfAccountResponse>('data');

/**
 * Opens the archive confirmation modal for a specific masterChartOfAccount.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: masterChartOfAccount.value?._id,
    label: masterChartOfAccount.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current masterChartOfAccount.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: masterChartOfAccount.value?._id,
    label: masterChartOfAccount.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current masterChartOfAccount.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: masterChartOfAccount.value?._id,
    label: masterChartOfAccount.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/master/chart-of-accounts');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Master Chart of Accounts"
    :api="archiveMasterChartOfAccountApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Master Chart of Accounts"
    :api="restoreMasterChartOfAccountApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Master Chart of Accounts"
    :api="deleteMasterChartOfAccountApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('master:chart-of-accounts:create')" :to="`/master/chart-of-accounts/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:chart-of-accounts:update') && masterChartOfAccount?._id" :to="`/master/chart-of-accounts/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:chart-of-accounts:module')" :to="`/master/chart-of-accounts/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/master/chart-of-accounts/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('master:chart-of-accounts:delete') && masterChartOfAccount?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:chart-of-accounts:update') && masterChartOfAccount?._id && !masterChartOfAccount.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:chart-of-accounts:update') && masterChartOfAccount?._id && masterChartOfAccount.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

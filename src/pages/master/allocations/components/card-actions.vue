<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveMasterAllocationApi } from '@/api/master/allocations/archive.api';
import { deleteMasterAllocationApi } from '@/api/master/allocations/delete.api';
import type { IMasterAllocationResponse } from '@/api/master/allocations/find-by-id.api';
import { restoreMasterAllocationApi } from '@/api/master/allocations/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const masterAllocation = defineModel<IMasterAllocationResponse>('data');

/**
 * Opens the archive confirmation modal for a specific masterAllocation.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: masterAllocation.value?._id,
    label: masterAllocation.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current masterAllocation.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: masterAllocation.value?._id,
    label: masterAllocation.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current masterAllocation.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: masterAllocation.value?._id,
    label: masterAllocation.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/master/allocations');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Master Allocations"
    :api="archiveMasterAllocationApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Master Allocations"
    :api="restoreMasterAllocationApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Master Allocations"
    :api="deleteMasterAllocationApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('master:allocations:create')" :to="`/master/allocations/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:allocations:update') && masterAllocation?._id" :to="`/master/allocations/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:allocations:module')" :to="`/master/allocations/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/master/allocations/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('master:allocations:delete') && masterAllocation?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:allocations:update') && masterAllocation?._id && !masterAllocation.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:allocations:update') && masterAllocation?._id && masterAllocation.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveMasterSupplierGroupApi } from '@/api/master/supplier-groups/archive.api';
import { deleteMasterSupplierGroupApi } from '@/api/master/supplier-groups/delete.api';
import type { IMasterSupplierGroupResponse } from '@/api/master/supplier-groups/find-by-id.api';
import { restoreMasterSupplierGroupApi } from '@/api/master/supplier-groups/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const masterSupplierGroup = defineModel<IMasterSupplierGroupResponse>('data');

/**
 * Opens the archive confirmation modal for a specific masterSupplierGroup.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: masterSupplierGroup.value?._id,
    label: masterSupplierGroup.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current masterSupplierGroup.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: masterSupplierGroup.value?._id,
    label: masterSupplierGroup.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current masterSupplierGroup.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: masterSupplierGroup.value?._id,
    label: masterSupplierGroup.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/master/supplier-groups');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Master Supplier Groups"
    :api="archiveMasterSupplierGroupApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Master Supplier Groups"
    :api="restoreMasterSupplierGroupApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Master Supplier Groups"
    :api="deleteMasterSupplierGroupApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('master:supplier-groups:create')" :to="`/master/supplier-groups/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:supplier-groups:update') && masterSupplierGroup?._id" :to="`/master/supplier-groups/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:supplier-groups:module')" :to="`/master/supplier-groups/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/master/supplier-groups/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('master:supplier-groups:delete') && masterSupplierGroup?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:supplier-groups:update') && masterSupplierGroup?._id && !masterSupplierGroup.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:supplier-groups:update') && masterSupplierGroup?._id && masterSupplierGroup.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

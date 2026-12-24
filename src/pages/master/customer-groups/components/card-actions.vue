<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveMasterCustomerGroupApi } from '@/api/master/customer-groups/archive.api';
import { deleteMasterCustomerGroupApi } from '@/api/master/customer-groups/delete.api';
import type { IMasterCustomerGroupResponse } from '@/api/master/customer-groups/find-by-id.api';
import { restoreMasterCustomerGroupApi } from '@/api/master/customer-groups/restore.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const masterCustomerGroup = defineModel<IMasterCustomerGroupResponse>('data');

/**
 * Opens the archive confirmation modal for a specific masterCustomerGroup.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: masterCustomerGroup.value?._id,
    label: masterCustomerGroup.value?.code,
  });
};

/**
 * Opens the restore confirmation modal for the current masterCustomerGroup.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: masterCustomerGroup.value?._id,
    label: masterCustomerGroup.value?.code,
  });
};

/**
 * Opens the delete confirmation modal for the current masterCustomerGroup.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: masterCustomerGroup.value?._id,
    label: masterCustomerGroup.value?.code,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/master/customer-groups');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="Master Customer Groups"
    :api="archiveMasterCustomerGroupApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="Master Customer Groups"
    :api="restoreMasterCustomerGroupApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Master Customer Groups"
    :api="deleteMasterCustomerGroupApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('master:customer-groups:create')" :to="`/master/customer-groups/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:customer-groups:update') && masterCustomerGroup?._id" :to="`/master/customer-groups/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('master:customer-groups:module')" :to="`/master/customer-groups/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/master/customer-groups/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('master:customer-groups:delete') && masterCustomerGroup?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:customer-groups:update') && masterCustomerGroup?._id && !masterCustomerGroup.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('master:customer-groups:update') && masterCustomerGroup?._id && masterCustomerGroup.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

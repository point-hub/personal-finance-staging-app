<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { archiveUserApi } from '@/api/administrator/users/archive.api';
import { deleteUserApi } from '@/api/administrator/users/delete.api';
import { restoreUserApi } from '@/api/administrator/users/restore.api';
import { useAuthStore } from '@/stores/auth.store';

import type { IForm } from '../details/form';

const emit = defineEmits(['archived', 'restored']);

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const archiveModalRef = ref();
const restoreModalRef = ref();
const deleteModalRef = ref();
const user = defineModel<IForm>('data');

/**
 * Opens the archive confirmation modal for the current user.
 */
const onArchiveModal = () => {
  archiveModalRef.value.toggleModal({
    _id: user.value?._id,
    label: user.value?.name,
  });
};

/**
 * Opens the restore confirmation modal for the current user.
 */
const onRestoreModal = () => {
  restoreModalRef.value.toggleModal({
    _id: user.value?._id,
    label: user.value?.name,
  });
};

/**
 * Opens the delete confirmation modal for the current user.
 */
const onDeleteModal = () => {
  deleteModalRef.value.toggleModal({
    _id: user.value?._id,
    label: user.value?.name,
  });
};

/**
 * After a successful delete the role no longer exists, so go back to the list.
 */
const onDeleted = async () => {
  await router.push('/administrator/users');
};
</script>

<template>
  <base-action-modal
    ref="archiveModalRef"
    type="archive"
    entity-name="User"
    :api="archiveUserApi"
    @done="emit('archived')"
  />
  <base-action-modal
    ref="restoreModalRef"
    type="restore"
    entity-name="User"
    :api="restoreUserApi"
    @done="emit('restored')"
  />
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="User"
    :api="deleteUserApi"
    require-password
    @done="onDeleted"
  />

  <base-card class="py-3! gap-0!">
    <div class="flex gap-2 overflow-auto scrollbar-hidden">
      <router-link v-if="authStore.hasPermission('users:create')" :to="`/administrator/users/create`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-plus" /> CREATE
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('users:update') && user?._id" :to="`/administrator/users/${route.params.id}/edit`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-pen" /> EDIT
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('users:module')" :to="`/administrator/users/${route.params.id}/histories`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:rectangle-history-circle-user" /> HISTORIES
        </base-button>
      </router-link>
      <router-link v-if="authStore.hasPermission('audit-logs:module')" :to="`/administrator/users/${route.params.id}/audits`">
        <base-button variant="filled" color="primary" size="sm" class="font-bold">
          <base-icon icon="i-fa-solid:file-magnifying-glass" /> AUDITS
        </base-button>
      </router-link>
      <base-button v-if="authStore.hasPermission('users:delete') && user?._id" @click="onDeleteModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:trash-xmark" /> DELETE
      </base-button>
      <base-button v-if="authStore.hasPermission('users:update') && user?._id && !user.is_archived" @click="onArchiveModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-archive" /> ARCHIVE
      </base-button>
      <base-button v-if="authStore.hasPermission('users:update') && user?._id && user.is_archived" @click="onRestoreModal" variant="filled" color="primary" size="sm" class="font-bold">
        <base-icon icon="i-fa-solid:box-arrow-up" /> RESTORE
      </base-button>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

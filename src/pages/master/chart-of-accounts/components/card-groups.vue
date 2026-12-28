<script setup lang="ts">
import type { TreeNode } from '@point-hub/papp';
import { onMounted, ref } from 'vue';

import { deleteMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/delete.api';
import { getMasterChartOfAccountsApi, type IMasterChartOfAccountData } from '@/api/master/chart-of-accounts/get.api';

import type CreateMasterChartOfAccountGroupModal from './create-master-chart-of-account-group-modal.vue';
import type EditMasterChartOfAccountGroupModal from './edit-master-chart-of-account-group-modal.vue';

const groups = ref<TreeNode[]>([
  {
    id: 'asset',
    label: 'Asset',
    isOpen: true,
    children: [
      {
        id: 'current-asset',
        label: 'Current Asset',
        isOpen: true,
        children: [
          { id: 'cash', label: 'Cash asdasdasdsaasda sda sdsad asd' },
          { id: 'bank', label: 'Bank' },
        ],
      },
      { id: 'fixed-asset', label: 'Fixed Asset' },
      { id: 'accumulated-depreciation', label: 'Accumulated Depreciation' },
    ],
  },
  { id: 'liability', label: 'Liability', children: [] },
  { id: 'equity', label: 'Equity', children: [] },
  { id: 'income', label: 'Income', children: [] },
  { id: 'expense', label: 'Expense', children: [] },
]);

const createModalRef = ref<InstanceType<typeof CreateMasterChartOfAccountGroupModal>>();
const editModalRef = ref<InstanceType<typeof EditMasterChartOfAccountGroupModal>>();
const deleteModalRef = ref();

/**
 * Marks the clicked node as bold, and shows its actions when depth >= 2.
 * All other nodes are reset.
 */
function onSelect(selected: TreeNode, depth: number) {
  const update = (nodes: TreeNode[]) => {
    for (const node of nodes) {
      const isSelected = node.id === selected.id;

      node.bold = isSelected;
      node.actions = isSelected && depth >= 2;

      if (node.children) update(node.children);
    }
  };

  update(groups.value);
}

function onEdit(node: TreeNode) {
  console.log('edit', node.id);
}

function onDelete(node: TreeNode) {
  console.log('delete', node.id);
}

const onCreateModal = () => createModalRef.value?.open();

const onEditModal = (group: IMasterChartOfAccountData) =>
  editModalRef.value?.open(group);

const onUpdated = () => getMasterChartOfAccountsApi();

const onDeleted = async () => {
  getMasterChartOfAccountsApi();
};

/**
 * Opens the delete confirmation modal for the current masterSupplierGroup.
 */
const onDeleteModal = (_id: string, label: string) => {
  deleteModalRef.value.toggleModal({ _id, label });
};

onMounted(async () => {
  getMasterChartOfAccountsApi();
});

</script>

<template>
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Master Supplier Group"
    :api="deleteMasterChartOfAccountApi"
    @done="onDeleted"
  />

  <create-master-chart-of-account-group-modal ref="createModalRef" @done="resetPageAndFetch" />
  <edit-master-chart-of-account-group-modal ref="editModalRef" @done="onUpdated" />

  <base-card title="Groups">
    <div class="group-tree">
      <base-treeview :nodes="groups">
        <template #label="{ node, isOpen, depth }">
          <!-- icon: click bubbles to the treeview button, so it folds/unfolds -->
          <span class="clickable flex">
            <base-icon
              class="shrink-0"
              :icon="
                node.children === undefined
                  ? 'i-fa-regular:file'
                  : isOpen
                    ? 'i-fa-regular:folder-open'
                    : 'i-fa-regular:folder-closed'
              "
            />
          </span>

          <!-- name: .stop keeps the click from folding the node -->
          <div class="clickable flex items-center" @click.stop="onSelect(node, depth)">
            <span v-if="node.meta?.code" class="rounded bg-gray-200 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">
              {{ node.meta.code }}
            </span>

            <span
              :class="{
                'font-extrabold': node.bold,
                'text-gray-400 line-through': node.meta?.inactive,
              }"
            >
              {{ node.label }}
            </span>

            <span v-if="node.meta?.balance" class="text-sm text-green-600">
              {{ node.meta.balance }}
            </span>
          </div>
        </template>

        <template #actions="{ node }">
          <base-icon
            icon="i-fa-regular:square-plus"
            class="h-4 w-4 cursor-pointer bg-blue-600"
            @click="onCreateModal(node)"
          />
          <base-icon
            icon="i-fa-regular:edit"
            class="h-4 w-4 cursor-pointer bg-blue-600"
            @click="onEditModal(node)"
          />
          <base-icon
            icon="i-fa-regular:trash"
            class="h-4 w-4 cursor-pointer bg-red-600"
            @click="onDeleteModal(node)"
          />
        </template>
      </base-treeview>
    </div>
  </base-card>
</template>

<style scoped lang="postcss">
.group-tree :deep([role='treeitem'] > button) {
  pointer-events: none;
}

.clickable {
  pointer-events: auto;
  cursor: pointer;
}
</style>
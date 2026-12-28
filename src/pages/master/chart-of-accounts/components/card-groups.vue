<script setup lang="ts">
import type { TreeNode } from '@point-hub/papp';
import { onMounted, ref } from 'vue';

import { deleteMasterChartOfAccountApi } from '@/api/master/chart-of-accounts/delete.api';
import { getMasterChartOfAccountsApi, type IMasterChartOfAccountData } from '@/api/master/chart-of-accounts/get.api';
import BaseActionModal from '@/components/base-action-modal.vue';
import { toast } from '@/toast';

import CreateMasterChartOfAccountGroupModal from './create-master-chart-of-account-group-modal.vue';
import EditMasterChartOfAccountGroupModal from './edit-master-chart-of-account-group-modal.vue';

const groups = ref<TreeNode[]>([]);
const accountsById = new Map<string, IMasterChartOfAccountData>();
let selectedId: string | undefined;

const createModalRef = ref<InstanceType<typeof CreateMasterChartOfAccountGroupModal>>();
const editModalRef = ref<InstanceType<typeof EditMasterChartOfAccountGroupModal>>();
const deleteModalRef = ref();

/** Collects the IDs of open nodes, so reloading keeps the tree as the user left it. */
function getOpenIds(nodes: TreeNode[], openIds = new Set<string>()) {
  for (const node of nodes) {
    if (node.isOpen) openIds.add(String(node.id));
    if (node.children) getOpenIds(node.children, openIds);
  }

  return openIds;
}

/** Builds the tree from a flat list using `parent_id`. */
function buildTree(accounts: IMasterChartOfAccountData[]): TreeNode[] {
  const openIds = getOpenIds(groups.value);
  const isFirstLoad = groups.value.length === 0;
  const sorted = [...accounts].sort((a, b) => String(a.code).localeCompare(String(b.code)));

  const nodes = new Map(
    sorted.map((account) => [
      account._id!,
      {
        id: account._id!,
        label: account.name ?? '',
        isOpen: isFirstLoad ? !account.parent_id : openIds.has(account._id!),
        children: [] as TreeNode[],
        meta: { code: account.code, inactive: account.is_archived },
      },
    ]),
  );

  const roots: TreeNode[] = [];

  for (const account of sorted) {
    const node = nodes.get(account._id!)!;
    const parent = account.parent_id ? nodes.get(account.parent_id) : undefined;

    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  return roots;
}

/**
 * Marks the selected node as bold and shows its actions. All other nodes are reset.
 * Level 0 has no actions, level 1 only allows create, and level 2+ allows all.
 */
function applySelection(nodes: TreeNode[], depth = 0) {
  for (const node of nodes) {
    const isSelected = node.id === selectedId;

    node.bold = isSelected;
    node.actions = isSelected && depth >= 1;
    node.meta = { ...node.meta, canModify: depth >= 2 };

    if (node.children) applySelection(node.children, depth + 1);
  }
}

async function fetchGroups() {
  const response = await getMasterChartOfAccountsApi({
    page_size: 1000,
    filter: {
      is_postable: false,
    },
  });
  const accounts: IMasterChartOfAccountData[] = response?.data ?? [];

  accountsById.clear();
  for (const account of accounts) accountsById.set(account._id!, account);

  groups.value = buildTree(accounts);
  applySelection(groups.value);
}

const emit = defineEmits<{ select: [group?: IMasterChartOfAccountData] }>();

function onSelect(selected: TreeNode) {
  const id = String(selected.id);
  selectedId = selectedId === id ? undefined : id;
  applySelection(groups.value);
  emit('select', selectedId ? accountsById.get(selectedId) : undefined);
}

/** Opens the create modal with the clicked group as the parent. */
const onCreateModal = (node: TreeNode) =>
  createModalRef.value?.open(accountsById.get(String(node.id)));

/** Opens the edit modal for the clicked group. */
const onEditModal = (node: TreeNode) => {
  const account = accountsById.get(String(node.id));
  if (account) editModalRef.value?.open(account);
};

/** Opens the delete confirmation modal, unless the group has child groups or accounts. */
const onDeleteModal = async (node: TreeNode) => {
  const response = await getMasterChartOfAccountsApi({
    filter: {
      parent_id: String(node.id),
    },
    page_size: 1,
  });

  if (response.data.length > 0) {
    toast(`Cannot delete "${node.label}" because it has child groups or accounts.`, { color: 'danger' });
    return;
  }

  deleteModalRef.value?.toggleModal({ _id: node.id, label: node.label });
};

onMounted(fetchGroups);
</script>

<template>
  <base-action-modal
    ref="deleteModalRef"
    type="delete"
    entity-name="Chart of Account Group"
    :api="deleteMasterChartOfAccountApi"
    @done="fetchGroups"
  />

  <create-master-chart-of-account-group-modal ref="createModalRef" @done="fetchGroups" />
  <edit-master-chart-of-account-group-modal ref="editModalRef" @done="fetchGroups" />

  <base-card title="Groups">
    <div class="group-tree">
      <base-treeview :nodes="groups">
        <template #label="{ node, isOpen }">
          <!-- icon: click bubbles to the treeview button, so it folds/unfolds -->
          <span class="clickable flex">
            <base-icon
              class="shrink-0"
              :icon="
                node.children === undefined
                  ? 'i-fa-duotone:file'
                  : isOpen
                    ? 'i-fa-duotone:folder-open'
                    : 'i-fa-duotone:folder-closed'
              "
            />
          </span>

          <!-- name: .stop keeps the click from folding the node -->
          <div class="clickable flex items-center gap-1" @click.stop="onSelect(node)">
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
            icon="i-fa-solid:square-plus"
            class="h-4 w-4 cursor-pointer bg-blue-600"
            @click="onCreateModal(node)"
          />
          <base-icon
            v-if="node.meta?.canModify"
            icon="i-fa-solid:pencil-line"
            class="h-4 w-4 cursor-pointer bg-blue-600"
            @click="onEditModal(node)"
          />
          <base-icon
            v-if="node.meta?.canModify"
            icon="i-fa-solid:trash"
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
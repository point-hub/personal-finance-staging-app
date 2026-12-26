<script setup lang="ts">
import type { TreeNode } from '@point-hub/papp';

const groups: TreeNode[] = [
  {
    id: 'asset',
    label: 'Asset',
    isOpen: true,
    bold: true,
    children: [
      {
        id: 'current-asset',
        label: 'Current Asset',
        isOpen: true,
        children: [
          {
            id: 'cash',
            label: 'Cash',
            bold: true,
            actions: true,
          },
          {
            id: 'bank',
            label: 'Bank',
          },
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
];

function onEdit(node: TreeNode) {
  console.log('edit', node.id);
}

function onDelete(node: TreeNode) {
  console.log('delete', node.id);
}
</script>

<template>
  <base-card title="Groups">
    <base-treeview :nodes="groups">
      <template #actions="{ node }">
        <base-icon
          icon="i-fa-solid:edit"
          class="h-4 w-4 cursor-pointer bg-blue-500"
          @click="onEdit(node)"
        />
        <base-icon
          icon="i-fa-solid:trash"
          class="h-4 w-4 cursor-pointer bg-red-500"
          @click="onDelete(node)"
        />
      </template>
    </base-treeview>
  </base-card>
</template>
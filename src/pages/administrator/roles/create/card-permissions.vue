<script setup lang="ts">
import { onMounted, ref, watchEffect } from 'vue';

import { getPermissionsApi } from '@/api/administrator/permissions/get.api';

import { type IForm } from './form';

defineProps<{
  isSaving?: boolean
}>();

const data = defineModel<Partial<IForm>>('data', { required: true });

watchEffect(() => {
  if (!Array.isArray(data.value.permissions)) {
    data.value.permissions = [];
  }
});

// The action is the LAST segment: "master:suppliers:read" -> "master:suppliers" + "read"
const toResourceActions = (list: { name: string }[]) => {
  const result: Record<string, string[]> = {};

  for (const { name } of list) {
    const index = name.lastIndexOf(':');
    const resource = name.slice(0, index);
    const action = name.slice(index + 1);
    if (index < 1 || !action) continue;

    result[resource] ??= [];
    if (!result[resource].includes(action)) {
      result[resource].push(action);
    }
  }

  const ORDER = ['module', 'read', 'create', 'update', 'delete', 'approval'];
  const rank = (action: string) => {
    const i = ORDER.indexOf(action);
    return i === -1 ? ORDER.length : i; // unknown actions go last
  };

  for (const actions of Object.values(result)) {
    actions.sort((a, b) => rank(a) - rank(b));
  }

  return result;
};

const GROUPS = [
  {
    label: 'Master',
    resources: {
      'master': 'Menu Master',
      'master:supplier-groups': 'Supplier Groups',
      'master:suppliers': 'Suppliers',
      'master:customer-groups': 'Customer Groups',
      'master:customers': 'Customers',
      'master:allocations': 'Allocations',
      'master:chart-of-accounts': 'Chart of Accounts',
    },
  },
  {
    label: 'Finance',
    resources: {
      'finance': 'Menu Finance',
      'finance:bank-payments': 'Bank Payments',
      'finance:cash-payments': 'Cash Payments',
      'finance:bank-report': 'Bank Report',
      'finance:cash-report': 'Cash Report',
      'finance:allocation-report': 'Allocation Report',
    },
  },
  {
    label: 'Accounting',
    resources: {
      'accounting': 'Menu Accounting',
      'accounting:general-ledger': 'General Ledger',
    },
  },
  {
    label: 'Administrator',
    resources: {
      'administrator': 'Menu Administrator',
      'users': 'Users',
      'roles': 'Roles',
      'audit-logs': 'Audit Logs',
    },
  },
];

const availablePermissions = ref<Record<string, string[]>>({});

const hasPermission = (resource: string, action: string) => {
  return !!data.value.permissions?.includes(`${resource}:${action}`);
};

const togglePermission = (resource: string, action: string, checked: boolean) => {
  const key = `${resource}:${action}`;
  const others = (data.value.permissions ?? []).filter(p => p !== key);
  data.value.permissions = checked ? [...others, key] : others;
};

const checkAll = (resources: Record<string, string>, checked: boolean) => {
  for (const resource of Object.keys(resources)) {
    for (const action of availablePermissions.value[resource] ?? []) {
      togglePermission(resource, action, checked);
    }
  }
};

onMounted(async () => {
  const response = await getPermissionsApi();
  availablePermissions.value = toResourceActions(response.data);
});
</script>

<template>
  <base-card title="Permissions">
    <BaseTabGroup as="div" class="dark:bg-slate-800">
      <BaseTabList class="tablist">
        <BaseTab v-for="group in GROUPS" :key="group.label" as="template" v-slot="{ selected }">
          <a href="javascript:void(0)" class="tab" :class="{ 'border-b-2 !border-slate-500': selected }">
            {{ group.label }}
          </a>
        </BaseTab>
      </BaseTabList>

      <BaseTabPanels class="flex-1 text-sm p-4">
        <BaseTabPanel v-for="group in GROUPS" :key="group.label">
          <div class="flex gap-2 pt-2 pb-8">
            <base-button class="px-4!" size="xs" color="primary" :disabled="isSaving" @click="checkAll(group.resources, true)">
              Select All
            </base-button>
            <base-button class="px-4!" size="xs" color="danger" :disabled="isSaving" @click="checkAll(group.resources, false)">
              Deselect All
            </base-button>
          </div>

          <div class="flex flex-col gap-4">
            <template v-for="(label, resource) in group.resources" :key="resource">
              <div v-if="availablePermissions[resource]" class="flex flex-col lg:flex-row lg:gap-8">
                <p class="uppercase font-bold lg:w-48">{{ label }}</p>
                <div v-for="action in availablePermissions[resource]" :key="action">
                  <base-checkbox
                    class="uppercase"
                    :text="action"
                    :disabled="isSaving"
                    :model-value="hasPermission(resource, action)"
                    @update:model-value="(v: boolean) => togglePermission(resource, action, v)"
                  />
                </div>
              </div>
            </template>
          </div>
        </BaseTabPanel>
      </BaseTabPanels>
    </BaseTabGroup>
  </base-card>
</template>

<style scoped lang="postcss">
.tablist {
  @apply flex overflow-x-auto pt-4 border-b border-slate-200 dark:border-[#191e3a];
}
.tab {
  @apply flex pb-2 px-4 gap-2 items-center -mb-[1px] whitespace-nowrap outline-none;
}
</style>
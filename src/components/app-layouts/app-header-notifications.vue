<script setup lang="ts">
import { BaseButton, BasePopover, BaseTab, BaseTabGroup, BaseTabList, BaseTabPanel, BaseTabPanels } from '@point-hub/papp';
import { ref } from 'vue';

import ActivityLogItem from '@/components/activity-log-item.vue';
import { useNotification } from '@/composables/use-notification';
import { useRecentLogs } from '@/composables/use-recent-logs';
import { useAuthStore } from '@/stores/auth.store';

const { unreadCount } = useNotification();
const authStore = useAuthStore();
const popoverRef = ref();

const { logs } = useRecentLogs(authStore.authUser?._id);

const tabs = [
  { label: 'Notifications', icon: 'i-ph-regular:bell-duotone' },
  { label: 'Logs', icon: 'i-ph-regular:folder-notch-minus-duotone' },
];
</script>

<template>
  <base-popover ref="popoverRef" placement="bottom">
    <base-button type="button" size="xs" @click="popoverRef.toggle()">
      <base-icon icon="i-ph-regular:bell-ringing" class="w-6 h-6" />
      <span v-if="unreadCount" class="absolute -mt-6 -mr-6 h-2 w-2 flex items-center justify-center">
        <span class="absolute h-full w-full inline-flex animate-ping rounded-full bg-red-400 opacity-80" />
        <span class="h-2 w-2 inline-flex rounded-full bg-red-400" />
      </span>
    </base-button>

    <template #content>
      <div class="popper-root">
        <base-tab-group as="div" class="bg-slate-100 dark:bg-slate-800">
          <base-tab-list class="flex overflow-x-auto overflow-y-hidden pt-4 border-b border-slate-200 dark:border-[#191e3a] scrollbar-hidden">
            <base-tab v-for="tab in tabs" :key="tab.label" as="template" v-slot="{ selected }">
              <a href="javascript:void(0);" class="flex pb-1 px-2 gap-1 items-center !outline-none"
                :class="{ 'border-b-2 !border-slate-500': selected }">
                <base-icon :icon="tab.icon" />
                <p>{{ tab.label }}</p>
              </a>
            </base-tab>
          </base-tab-list>

          <base-tab-panels class="flex-1 bg-white dark:bg-slate-700 text-sm p-4">
            <base-tab-panel>
              <div class="pb-8 text-center mt-5">
                <p class="text-base font-semibold text-slate-700 dark:text-slate-100">Empty Notification</p>
                <p class="text-slate-400 dark:text-slate-300">There are no new notifications</p>
              </div>
            </base-tab-panel>

            <base-tab-panel>
              <div v-if="!logs.length" class="pb-8 text-center mt-5">
                <p class="text-base font-semibold text-slate-700 dark:text-slate-100">Empty Logs</p>
                <p class="text-slate-400 dark:text-slate-300">There are no unread logs</p>
              </div>
              <template v-else>
                <div class="overflow-y-auto flex flex-col gap-4 max-h-80 -mx-4 px-4">
                  <activity-log-item
                    v-for="log in logs"
                    :key="log.operation_id"
                    :log="log"
                    @navigate="popoverRef.toggle(false)"
                  />
                </div>
                <router-link to="/administrator/audit-logs"
                  class="flex items-center justify-center my-2 -mb-2 p-2 hover:bg-slate-100"
                  @click="popoverRef.toggle(false)">
                  See all logs
                </router-link>
              </template>
            </base-tab-panel>
          </base-tab-panels>
        </base-tab-group>
      </div>
    </template>
  </base-popover>
</template>
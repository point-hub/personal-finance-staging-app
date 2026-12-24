<script setup lang="ts">
import { computed } from 'vue';

import { getLogAction } from '@/utils/log-action';
import { getEntityLink } from '@/utils/router-resolver';

export interface ILog {
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
  module: string;
  entity_ref: string;
}

const props = defineProps<{ log: ILog }>();
defineEmits<{ navigate: [] }>();

const cfg = computed(() => getLogAction(props.log.action));
const to = computed(() =>
  getEntityLink({ entity_type: props.log.entity_type, entity_id: props.log.entity_id }),
);

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

const date = computed(() => dateFmt.format(new Date(props.log.created_at)));
const time = computed(() => timeFmt.format(new Date(props.log.created_at)));

const ICONS: Record<string, string> = {
  plus: 'i-mc-filled:plus',
  edit: 'i-mc-filled:pencil-2',
  delete: 'i-mc-filled:delete-2',
  approve: 'i-fa-solid:file-circle-check',
  reject: 'i-fa-solid:file-circle-xmark',
  archive: 'i-mc-filled:archive',
  restore: 'i-mc-filled:unarchive',
};

const iconClass = computed(() => ICONS[cfg.value.icon] ?? ICONS.edit);

const toneClass = computed(() =>
  cfg.value.tone === 'danger'
    ? 'bg-danger/10 dark:bg-danger/15'
    : 'bg-info/10 dark:bg-info/15',
);
</script>

<template>
  <router-link :to="to" class="flex items-start space-x-2" @click="$emit('navigate')">
    <div class="h-10 w-10 flex shrink-0 items-center justify-center rounded-lg" :class="toneClass">
      <base-icon :icon="iconClass" />
    </div>
    <div class="min-w-0 break-words">
      <p class="text-sm text-slate-500 dark:text-slate-100">
        <span class="font-extrabold">{{ date }}</span>
        <span class="pl-1 text-xs">{{ time }}</span>
      </p>
      <div class="text-xs text-slate-700 dark:text-slate-300 uppercase">
        <span class="line-clamp-3">{{ log.action }} {{ log.module }} {{ log.entity_ref }}</span>
      </div>
    </div>
  </router-link>
</template>
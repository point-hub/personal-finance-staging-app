<script setup lang="ts">
import { computed } from 'vue';

import { type RealtimeStatus,realtimeStatus } from '@/plugins/ably';

withDefaults(defineProps<{
  dot?: boolean
}>(), { dot: false });

const config: Record<RealtimeStatus, { label: string, dot: string, text: string }> = {
  idle: { label: 'Offline', dot: 'bg-gray-400', text: 'text-gray-600' },
  connecting: { label: 'Connecting', dot: 'bg-yellow-500 animate-pulse', text: 'text-yellow-700' },
  connected: { label: 'Live', dot: 'bg-green-500', text: 'text-green-700' },
  unavailable: { label: 'Reconnecting', dot: 'bg-red-500 animate-pulse', text: 'text-red-700' },
};

const current = computed(() => config[realtimeStatus.value]);
</script>

<template>
  <!-- Dot only: for overlaying on avatars -->
  <span
    v-if="dot"
    class="block h-3 w-3 rounded-full border-2 border-white dark:border-slate-700"
    :class="current.dot"
    role="status"
    :title="`Realtime: ${current.label}`"
  >
    <span class="sr-only">Realtime: {{ current.label }}</span>
  </span>

  <!-- Pill with label -->
  <span
    v-else
    class="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium"
    :class="current.text"
    role="status"
    :title="`Realtime: ${current.label}`"
  >
    <span class="h-2 w-2 rounded-full" :class="current.dot" />
    {{ current.label }}
  </span>
</template>
<script setup lang="ts">
import { isDefined } from '@vueuse/core';

import RealtimeBadge from '@/components/realtime-badge.vue';
import { useAuthStore } from '@/stores/auth.store';

const props = defineProps<{
  organization?: string
  avatar?: string
  username?: string
}>();

const authStore = useAuthStore();

const isOpen = defineModel<boolean>('is-open', { default: false });
const toggle = (val?: boolean) => {
  if (isDefined(val)) {
    isOpen.value = val;
    return;
  }

  isOpen.value = !isOpen.value;
};

defineExpose({ toggle, isOpen });
</script>

<template>
  <base-popover ref="accountPopoverRef" placement="bottom-end" v-model:is-open="isOpen">
    <button type="button" class="flex gap-2" @click="toggle()">
      <div class="flex flex-col justify-center items-end">
        <p class="text-sm truncate font-extrabold">{{ props.organization }}</p>
        <p class="text-sm truncate">{{ props.username }}</p>
      </div>
      <div class="relative">
        <base-avatar :size="48" :src="props.avatar" shape="squircle" :name="props.username" />
        <realtime-badge
          v-if="authStore.isAuthenticated"
          dot
          class="absolute bottom-0.5 right-0"
        />
      </div>
    </button>
    <template #content>
      <div class="popper-root p-2">
        <slot />
      </div>
    </template>
  </base-popover>
</template>

<style scoped lang="postcss">
.popper-root {
  @apply border-slate-100 shadow dark:shadow-dark mx-4 mt-1 max-h-[calc(100vh-6rem)] w-[calc(100vw-2rem)] flex flex-col border rounded-lg bg-white sm:m-0 sm:w-80 dark:border-slate-800 dark:bg-slate-700;
}
</style>

<script setup lang="ts">
const model = defineModel<string>();
const errors = defineModel<string[]>('errors');
const options = [
  { value: 'create', label: 'create' },
  { value: 'update', label: 'update' },
  { value: 'delete', label: 'delete' },
  { value: 'archive', label: 'archive' },
  { value: 'restore', label: 'restore' },
];
defineProps<{
  disabled?: boolean,
  placeholder?: string,
  paddingless?: boolean,
}>();
</script>

<template>
  <base-choosen
    title="Action"
    :placeholder="placeholder"
    v-model="model"
    :options="options"
    :errors="errors"
    :disabled="disabled"
    :paddingless="paddingless"
  />
</template>

<style scoped lang="postcss"></style>

<script setup lang="ts">
const model = defineModel<string>();
const errors = defineModel<string[]>('errors');
const options = [
  { value: 'user', label: 'user' },
  { value: 'anonymous', label: 'anonymous' },
];
defineProps<{
  disabled?: boolean,
  placeholder?: string,
  paddingless?: boolean,
}>();
</script>

<template>
  <base-choosen
    title="Actor Type"
    :placeholder="placeholder"
    v-model="model"
    :options="options"
    :errors="errors"
    :disabled="disabled"
    :paddingless="paddingless"
  />
</template>

<style scoped lang="postcss"></style>

<script setup lang="ts">
const model = defineModel<string>();
const errors = defineModel<string[]>('errors');
const options = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];
defineProps<{
  title: string,
  disabled?: boolean,
  placeholder?: string,
  paddingless?: boolean,
}>();
</script>

<template>
  <base-choosen
    :title="title"
    :placeholder="placeholder"
    v-model="model"
    :options="options"
    :errors="errors"
    :disabled="disabled"
    :paddingless="paddingless"
  />
</template>

<style scoped lang="postcss"></style>

<script setup lang="ts">
import { type IForm, type IFormError } from './form';

defineProps<{
  isSaving?: boolean
}>();

const data = defineModel<IForm>('data', { required: true });
data.value.code = '101.01';
data.value.name = 'Cash';
const errors = defineModel<IFormError>('errors', { required: true });
// errors.value.name = ['The name field is required.'];
// errors.value.code = ['The code field must be unique.'];
// errors.value.name = ['The name field must be unique.'];

import { ref } from 'vue';

const options = [
  {
    name: 'Debit',
  },
  {
    name: 'Credit',
  },
];

const accountRoleOptions = ref([
  {
    _id: '1',
    label: 'Cash',
    value: 'cash',
  },
  {
    _id: '2',
    label: 'Bank',
    value: 'bank',
  },
]);

const subledgerOptions = ref([
  {
    _id: '1',
    label: 'Jane',
    value: 'jane',
  },
]);

const selected = ref();
</script>

<template>
  <base-card title="Asset / Current Asset / Cash">
    <div class="flex flex-1 flex-col gap-4">
      <base-input layout="horizontal" label="Code" v-model="data.code" :errors="errors.code" :disabled="isSaving" />
      <base-input layout="horizontal" label="Name" required v-model="data.name" :errors="errors.name" :disabled="isSaving" />

      <base-radio required v-model="selected" :options="options" label="Normal Balance" layout="horizontal">
        <template v-slot="{ checked, option }">
          <div class="w-full cursor-pointer">
            <div
              :class="[
                checked
                  ? 'bg-blue-700 border-blue-700 text-white '
                  : 'bg-white dark:bg-slate-700 dark:text-white text-slate-900 dark:border-slate-600'
              ]"
              class="border border-slate-300!  py-1 px-3"
            >
              <div class="w-full flex space-x-1 items-center justify-between">
                <div v-if="checked" class="shrink-0 text-white">
                  <base-icon icon="i-fa-solid:square-check" />
                </div>
                <div v-if="!checked" class="shrink-0">
                  <base-icon icon="i-fa-thin:square" />
                </div>
                <div class="flex flex-col">
                  <div class="text-base font-semibold">{{ option.name }}</div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </base-radio>
      <base-input layout="horizontal" label="Account Role" required value="Cash" :errors="errors.name" :disabled="isSaving" />
      <base-input layout="horizontal" label="Subledger" required value="" :errors="errors.name" :disabled="isSaving" />
      <base-select
        label="Account Role"
        title="Account Role"
        placeholder="Select"
        v-model="data.account_role_id"
        :options="accountRoleOptions"
      />
      <base-select
        label="Subledger"
        title="Subledger"
        placeholder="Select"
        v-model="data.account_subledger_id"
        :options="subledgerOptions"
      />
      <base-checkbox v-model="selected" :options="options" label="Private" layout="horizontal" :helpers="['Only users with permission to manage private accounts can create this.']" />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>

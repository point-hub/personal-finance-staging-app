<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { getRolesApi, type IRoleData } from '@/api/administrator/roles/get.api';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import { type IForm, type IFormError } from './form';

const data = defineModel<IForm>('data', { required: true });
const errors = defineModel<IFormError>('errors', { required: true });

defineProps<{
  isSaving?: boolean
}>();

const roles = ref<IRoleData[]>([]);
const isLoadingRoles = ref(false);

const options = computed(() =>
  roles.value.map((role) => ({
    label: role.name,
    value: role._id,
  })),
);

onMounted(async () => {
  try {
    isLoadingRoles.value = true;
    const response = await getRolesApi({ page: 1, page_size: 100 });
    roles.value = response.data;
  } catch (error) {
    const errorResponse = handleError(error);
    toast(errorResponse.message ?? 'Failed to load roles', { color: 'danger' });
  } finally {
    isLoadingRoles.value = false;
  }
});
</script>

<template>
  <base-card>
    <div class="flex flex-col gap-2">
      <base-select
        label="Role"
        required
        v-model="data.role_id"
        :options="options"
        :errors="errors.role_id"
        :disabled="isSaving || isLoadingRoles"
        placeholder="Select"
        description="Select a role for managing what actions they can perform within a system."
      />
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>
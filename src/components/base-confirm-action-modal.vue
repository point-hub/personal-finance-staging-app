<script setup lang="ts">
import { ref } from 'vue';

import { verifyPasswordApi } from '@/api/administrator/users/verify-password.api';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';

import { useForm } from './base-confirm-action-form';

interface IProps {
  title: string
  requireReason?: boolean
  requirePassword?: boolean
  confirmText?: string
  cancelText?: string
  confirmColor?: 'danger' | 'primary' | 'secondary' // adjust to what base-button accepts
  // Optional async action. While it runs the confirm button is disabled,
  // and if it throws, the modal stays open and the typed reason is preserved.
  action?: (reason: string) => Promise<unknown> | unknown
}

const props = withDefaults(defineProps<IProps>(), {
  requireReason: false,
  requirePassword: false,
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  confirmColor: 'danger',
});

const emit = defineEmits(['close', 'success']);
const form = useForm();
const showModal = ref(false);
const isLoading = ref(false);

const toggleModal = (state?: boolean) => {
  showModal.value = state ?? !showModal.value;
  if (!showModal.value) {
    form.reset();
    isLoading.value = false;
  }
};

const onSubmit = async () => {
  // prevent calling twice use loading state
  if (isLoading.value) {
    return;
  }

  // optional to require password
  if (props.requirePassword && !form.data.password) {
    form.errors.password = ['The password field is required.'];
    return;
  }

  // optional to require reason
  if (props.requireReason && !form.data.reason?.trim()) {
    form.errors.reason = ['The reason field is required.'];
    return;
  }

  try {
    // start loading state
    isLoading.value = true;

    // check password
    if (props.requirePassword) {
      const responseVerifyPasswordUsersApi = await verifyPasswordApi({
        password: form.data.password!,
      });
      if (!responseVerifyPasswordUsersApi) {
        form.errors.password = ['Authentication failed'];
        return; // finally still runs and stops the loading state
      }
    }

    // run the parent's async action (if provided) BEFORE closing,
    // so errors are handled below and the modal stays open
    if (props.action) {
      await props.action(form.data.reason ?? '');
    }

    // still emitted so existing usages with @success keep working
    emit('success', form.data.reason);
    // closing also resets the form and loading state
    toggleModal(false);
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.message === 'Invalid Credentials') {
      form.errors.password = ['Wrong password.'];
    }
    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }
    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  } finally {
    // stop loading state
    isLoading.value = false;
  }
};

defineExpose({
  toggleModal,
  isLoading,
});
</script>

<template>
  <base-modal :title="title" :is-open="showModal" @on-close="toggleModal(false)">
    <div class="max-h-90vh overflow-auto">
      <div class="space-y-4">
        <slot></slot>
        <div class="flex flex-col gap-2">
          <base-input
            v-if="requirePassword"
            autofocus
            required
            type="password"
            layout="v"
            label="Password"
            v-model="form.data.password"
            :errors="form.errors.password"
            :helpers="['Please enter your password to make sure this isn\'t done by accident.']"
            border="full"
          />
          <base-textarea
            v-if="requireReason"
            required
            :autofocus="!requirePassword"
            layout="v"
            label="Reason"
            v-model="form.data.reason"
            :errors="form.errors.reason"
            :min-height="64"
            :helpers="['Leaving a reason helps you remember why you did this action.']"
            border="full"
          />
        </div>
        <div class="flex gap-2">
          <base-button :color="confirmColor" @click="onSubmit()" :disabled="isLoading">{{ confirmText }}</base-button>
          <base-button color="secondary" @click="toggleModal(false)">{{ cancelText }}</base-button>
        </div>
      </div>
    </div>
  </base-modal>
</template>
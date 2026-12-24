<script setup lang="ts">
import { ref } from 'vue';

import { isEmailExistsApi } from '@/api/administrator/auth/is-email-exists.api.ts';
import { signupApi } from '@/api/administrator/auth/signup.api.ts';
import { usePassword } from '@/composables/use-password.ts';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { validateRequiredFields } from '@/utils/validation';

import { useForm } from './form';
import signupSuccess from './signup-success.vue';

const isSignupSuccess = ref(false);
const signupEmail = ref();
const form = useForm();
const password = usePassword();

const onEmailChange = async () => {
  try {
    const response = await isEmailExistsApi({ email: form.data.email });
    if (response.exists === true) {
      form.errors.email = ['Email already exists'];
    }
  } catch (error) {
    const errorResponse = handleError(error);

    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }

    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
        timer: 5000,
      });
    }
  }
};

const onSubmit = async () => {
  if (!validateRequiredFields(form.data, ['username', 'email', 'password'], form.errors)) {
    return toast('Validation failed, Please check the highlighted fields.', { color: 'danger' });
  }

  if ((form.errors.password?.length ?? 0) > 0) {
    return toast('Please use a strong password', { color: 'danger' });
  }

  if (!form.isPasswordConfirmed.value) {
    form.errors.confirm_password = ['Password doesn\'t match'];
    return toast('Password confirmation does not match', { color: 'danger' });
  }

  if (!form.data.accept_terms) {
    return toast('Please accept terms & privacy', { color: 'danger' });
  }

  try {
    const response = await signupApi(form.data);
    if (response) {
      signupEmail.value = form.data.email;
      form.reset();
      isSignupSuccess.value = true;
    }
  } catch (error) {
    const errorResponse = handleError(error);

    if (errorResponse.errors) {
      form.setErrors(errorResponse.errors);
    }

    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  }
};
</script>

<template>
  <base-card v-if="!isSignupSuccess" class="max-w-xl">
    <div class="flex flex-col gap-8">
      <div class="flex flex-col gap-4">
        <base-input required label="Name" layout="vertical" v-model="form.data.name" :errors="form.errors.name" />
        <base-input required label="Username" layout="vertical" v-model="form.data.username" :errors="form.errors.username" />
        <base-input required label="Email" layout="vertical" v-model="form.data.email" :errors="form.errors.email" @change="onEmailChange" />

        <base-input
          required
          label="Password"
          layout="vertical"
          :type="password.type.value"
          v-model="form.data.password"
          :errors="form.errors.password"
          @keyup="form.validatePassword()"
          :reset-errors-on-update="false"
        >
          <template #suffix>
            <base-button @click="password.toggle" variant="text">
              <base-icon icon="i-fa-regular:eye" />
            </base-button>
          </template>
        </base-input>

        <base-input
          required
          label="Confirm Password"
          layout="vertical"
          :type="password.type.value"
          v-model="form.data.confirm_password"
          :errors="form.errors.confirm_password"
          @keyup="form.validateConfirmationPassword()"
          :reset-errors-on-update="false"
        >
          <template #suffix>
            <base-button @click="password.toggle" variant="text">
              <base-icon icon="i-fa-regular:eye" />
            </base-button>
          </template>
        </base-input>

        <div class="flex items-center gap-2">
          <base-checkbox v-model="form.data.accept_terms" />
          <p>
            Accept
            <a href="https://pointhub.net/terms" class="text-blue-600" target="_blank">Terms</a>
            &
            <a href="https://pointhub.net/privacy" class="text-blue-600" target="_blank">Privacy</a>
          </p>
        </div>
      </div>

      <base-button @click="onSubmit" type="submit" color="primary">Sign Up</base-button>
    </div>
  </base-card>

  <signup-success v-else :email="signupEmail" />
</template>

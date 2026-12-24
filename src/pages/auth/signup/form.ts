import { computed, reactive } from 'vue';

import { usePasswordValidation } from '@/composables/use-password-validation';

export interface IForm {
  name: string
  username: string
  email: string
  password: string
  confirm_password: string
  accept_terms: boolean
}

export type IFormError = Record<keyof IForm, string[]>;

const createDefaultForm = (): IForm => ({
  name: 'admin3',
  username: 'admin3',
  email: 'admin3@example.com',
  password: 'Admin123!',
  confirm_password: 'Admin123!',
  accept_terms: false,
});

const createDefaultFormError = (): IFormError => ({
  name: [],
  username: [],
  email: [],
  password: [],
  confirm_password: [],
  accept_terms: [],
});

export function useForm() {
  const data = reactive<IForm>(createDefaultForm());
  const errors = reactive<IFormError>(createDefaultFormError());

  /** Load an existing record (edit mode). Unlisted fields reset to undefined. */
  const setData = (source: IForm) => {
    Object.assign(data, createDefaultForm(), source);
  };

  /** Show errors from the server. Missing fields reset to []. */
  const setErrors = (source: Partial<IFormError> = {}) => {
    Object.assign(errors, createDefaultFormError(), source);
  };

  const clearErrors = () => setErrors();

  const reset = () => {
    Object.assign(data, createDefaultForm());
    clearErrors();
  };

  const passwordValidation = usePasswordValidation();

  const isPasswordConfirmed = computed(() => {
    if (!data.password || !data.confirm_password) {
      return false;
    }
    return (
      data.password.length > 0 &&
      data.confirm_password.length > 0 &&
      data.password && data.confirm_password &&
      errors.password.length === 0 &&
      errors.confirm_password.length === 0
    );
  });

  const validateConfirmationPassword = () => {
    errors.confirm_password = [];

    if (!data.confirm_password || data.confirm_password.length === 0) {
      return;
    }

    errors.confirm_password = passwordValidation.confirmed(data.password ?? '', data.confirm_password);
  };

  const validatePassword = () => {
    validateConfirmationPassword();

    if (!data.password || data.password.length === 0) {
      return;
    }

    errors.password = passwordValidation.validate(data.password);
  };

  return {
    data,
    errors,
    setData,
    setErrors,
    clearErrors,
    reset,
    isPasswordConfirmed,
    validateConfirmationPassword,
    validatePassword,
  };
}
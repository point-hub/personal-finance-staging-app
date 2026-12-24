import { computed, reactive } from 'vue';

import { usePasswordValidation } from '@/composables/use-password-validation';

export interface IForm {
  email: string
  name: string
  username: string
  role_id: string
  password: string
  confirm_password: string
  notes?: string
}

export type IFormError = Record<keyof IForm, string[]>;

const createDefaultForm = (): IForm => ({
  email: '',
  name: '',
  username: '',
  role_id: '',
  password: '',
  confirm_password: '',
  notes: undefined,
});

const createDefaultFormError = (): IFormError => ({
  email: [],
  name: [],
  username: [],
  role_id: [],
  password: [],
  confirm_password: [],
  notes: [],
});

export function useForm() {
  const passwordValidation = usePasswordValidation();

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

  const validateConfirmationPassword = () => {
    if (!data.confirm_password) {
      errors.confirm_password = [];
      return;
    }

    errors.confirm_password = passwordValidation.confirmed(data.password, data.confirm_password);
  };

  const validatePassword = () => {
    if (!data.password) {
      errors.password = [];
    } else {
      errors.password = passwordValidation.validate(data.password);
    }

    // Re-check confirmation, since it depends on the password value.
    validateConfirmationPassword();
  };

  const isPasswordConfirmed = computed(
    () =>
      !!data.password &&
      !!data.confirm_password &&
      data.password === data.confirm_password &&
      errors.password.length === 0 &&
      errors.confirm_password.length === 0,
  );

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
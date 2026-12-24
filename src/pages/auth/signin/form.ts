import { reactive } from 'vue';

export interface IForm {
  username: string
  password: string
  remember_me: boolean
}

export type IFormError = Record<keyof IForm, string[]>;

const createDefaultForm = (): IForm => ({
  username: '',
  password: '',
  remember_me: false,
});

const createDefaultFormError = (): IFormError => ({
  username: [],
  password: [],
  remember_me: [],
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

  return { data, errors, setData, setErrors, clearErrors, reset };
}
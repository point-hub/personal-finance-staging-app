import { reactive } from 'vue';

export interface IForm {
  code?: string
  name?: string
  email?: string
  address?: string
  phone?: string
  group_id?: string
  notes?: string
}

export type IFormError = Record<keyof IForm, string[]>;

const createDefaultForm = (): { [K in keyof Required<IForm>]: IForm[K] | undefined } => ({
  code: undefined,
  name: undefined,
  email: undefined,
  address: undefined,
  phone: undefined,
  group_id: undefined,
  notes: undefined,
});

const createDefaultFormError = (): IFormError => ({
  code: [],
  name: [],
  email: [],
  address: [],
  phone: [],
  group_id: [],
  notes: [],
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
import { reactive } from 'vue';

export interface IForm {
  parent_id?: string
  code?: string
  name?: string
  normal_balance?: 'debit' | 'credit'
  account_role_id?: string
  subledger_id?: string
  is_private?: boolean
  is_postable?: boolean
  notes?: string
}

export type IFormError = Record<keyof IForm, string[]>;

const createDefaultForm = (): { [K in keyof Required<IForm>]: IForm[K] | undefined } => ({
  parent_id: undefined,
  code: undefined,
  name: undefined,
  normal_balance: undefined,
  account_role_id: undefined,
  subledger_id: undefined,
  is_private: undefined,
  is_postable: true,
  notes: undefined,
});

const createDefaultFormError = (): IFormError => ({
  parent_id: [],
  code: [],
  name: [],
  normal_balance: [],
  account_role_id: [],
  subledger_id: [],
  is_private: [],
  is_postable: [],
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
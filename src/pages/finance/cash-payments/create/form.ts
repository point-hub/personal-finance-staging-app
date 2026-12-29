import { reactive } from 'vue';

export interface IPaymentDetail {
  id: string
  account_id: string | null
  allocation_id: string | null
  description: string
  amount: number | null
}

export interface IForm {
  date?: string
  code?: string
  contact_id?: string
  contact_type?: string
  cash_account_id?: string
  notes?: string
  details: IPaymentDetail[]
}

export type IFormError = Record<keyof IForm, string[]>;

const createDefaultForm = (): { [K in keyof Required<IForm>]: IForm[K] } => ({
  date: undefined,
  code: undefined,
  contact_id: undefined,
  contact_type: undefined,
  cash_account_id: undefined,
  notes: undefined,
  details: [],
});

const createDefaultFormError = (): IFormError => ({
  date: [],
  code: [],
  contact_id: [],
  contact_type: [],
  cash_account_id: [],
  notes: [],
  details: [],
});

export function useForm() {
  const data = reactive<IForm>(createDefaultForm());
  const errors = reactive<IFormError>(createDefaultFormError());

  /** Load an existing record (edit mode). Unlisted fields reset to their defaults. */
  const setData = (source: Partial<IForm>) => {
    const defaults = createDefaultForm();

    Object.assign(data, defaults, source, {
      // every row needs an id, which saved records may not have
      details: source.details?.map(row => ({ ...createPaymentDetail(), ...row })) ?? defaults.details,
    });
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
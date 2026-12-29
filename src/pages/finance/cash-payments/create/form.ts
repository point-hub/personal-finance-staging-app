import { reactive } from 'vue';

import type { IFinanceCashPaymentDetail } from '@/api/finance/cash-payments/types';

export interface IForm {
  date?: string
  code?: string
  contact_id?: string
  contact_type?: string
  cash_account_id?: string
  total?: number
  notes?: string
  details: IFinanceCashPaymentDetail[]
}

export type IFormError = Record<keyof IForm, string[]>;

const createDefaultForm = (): { [K in keyof Required<IForm>]: IForm[K] } => ({
  date: undefined,
  code: undefined,
  contact_id: undefined,
  contact_type: undefined,
  cash_account_id: undefined,
  total: undefined,
  notes: undefined,
  details: [],
});

const createDefaultFormError = (): IFormError => ({
  date: [],
  code: [],
  contact_id: [],
  contact_type: [],
  cash_account_id: [],
  total: [],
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
    // Object.assign(errors, createDefaultFormError(), source);
    Object.keys(errors)
      .filter(key => key.startsWith('details.'))
      .forEach(key => delete errors[key as keyof IFormError]);

    const cleaned = Object.fromEntries(
      Object.entries(source as Record<string, string[] | undefined>).map(([key, messages]) => [
        key,
        (messages ?? []).map(message => message
          .replace(`The ${key} field`, 'This field')
          .replace(`The ${key}`, 'This field')),
      ]),
    );

    Object.assign(errors, createDefaultFormError(), cleaned);

  };

  const clearErrors = () => setErrors();

  const reset = () => {
    Object.assign(data, createDefaultForm());
    clearErrors();
  };

  return { data, errors, setData, setErrors, clearErrors, reset };
}
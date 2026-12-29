import { reactive } from 'vue';

import type { IFinanceBankPaymentDetail } from '@/api/finance/bank-payments/types';

export interface IForm {
  type?: string
  date?: string
  code?: string
  contact_id?: string
  contact_type?: string
  bank_account_id?: string
  received?: number
  disbursed?: number
  notes?: string
  details: IFinanceBankPaymentDetail[]
}

export type DetailErrorKey = `details.${number}.${keyof IFinanceBankPaymentDetail}`;

export type IFormError = Record<keyof IForm, string[]> &
  Partial<Record<DetailErrorKey, string[]>>;

const createDefaultForm = (): { [K in keyof Required<IForm>]: IForm[K] } => ({
  type: undefined,
  date: undefined,
  code: undefined,
  contact_id: undefined,
  contact_type: undefined,
  bank_account_id: undefined,
  received: undefined,
  disbursed: undefined,
  notes: undefined,
  details: [],
});

const createDefaultFormError = (): IFormError => ({
  type: [],
  date: [],
  code: [],
  contact_id: [],
  contact_type: [],
  bank_account_id: [],
  received: [],
  disbursed: [],
  notes: [],
  details: [],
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
    (Object.keys(errors) as (keyof IFormError)[])
      .filter(key => key.startsWith('details.'))
      .forEach((key) => {
        delete errors[key];
      });

    const cleaned = Object.fromEntries(
      Object.entries(source).map(([key, messages]) => [
        key,
        (messages ?? []).map(message => message
          .replace(`The ${key} field`, 'This field')
          .replace(`The ${key}`, 'This field')),
      ]),
    ) as Partial<IFormError>;

    Object.assign(errors, createDefaultFormError(), cleaned);
  };

  const clearErrors = () => setErrors();

  const reset = () => {
    Object.assign(data, createDefaultForm());
    clearErrors();
  };

  return { data, errors, setData, setErrors, clearErrors, reset };
}

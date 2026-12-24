import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IFinanceBankPayment } from './types';

export type IFinanceBankPaymentResponse = Omit<IFinanceBankPayment,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findFinanceBankPaymentApi = async (_id: string, signal?: AbortSignal): Promise<IFinanceBankPaymentResponse> => {
  const response = await apiRequest.get(`/v1/finance/bank-payments/${_id}`, {
    signal,
  });

  return response.data;
};

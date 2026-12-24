import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IFinanceCashPayment } from './types';

export type IFinanceCashPaymentResponse = Omit<IFinanceCashPayment,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findFinanceCashPaymentApi = async (_id: string, signal?: AbortSignal): Promise<IFinanceCashPaymentResponse> => {
  const response = await apiRequest.get(`/v1/finance/cash-payments/${_id}`, {
    signal,
  });

  return response.data;
};

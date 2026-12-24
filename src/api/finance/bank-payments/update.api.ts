import { apiRequest } from '@/utils/api';

import type { IFinanceBankPayment } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<IFinanceBankPayment>

export const updateFinanceBankPaymentApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/finance/bank-payments/${_id}`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

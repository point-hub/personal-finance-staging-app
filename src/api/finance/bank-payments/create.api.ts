import { apiRequest } from '@/utils/api';

import type { ICreateFinanceBankPayment } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<ICreateFinanceBankPayment>

export const createFinanceBankPaymentApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/finance/bank-payments', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

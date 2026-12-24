import { apiRequest } from '@/utils/api';

import type { IFinanceBankReport } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IFinanceBankReport>

export const createFinanceBankReportApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/finance/bank-reports', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

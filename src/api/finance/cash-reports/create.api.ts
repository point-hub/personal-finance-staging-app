import { apiRequest } from '@/utils/api';

import type { IFinanceCashReport } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IFinanceCashReport>

export const createFinanceCashReportApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/finance/cash-reports', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

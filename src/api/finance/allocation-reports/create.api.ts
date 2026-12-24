import { apiRequest } from '@/utils/api';

import type { IFinanceAllocationReport } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IFinanceAllocationReport>

export const createFinanceAllocationReportApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/finance/allocation-reports', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

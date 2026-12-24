import { apiRequest } from '@/utils/api';

import type { IFinanceAllocationReport } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<IFinanceAllocationReport>

export const updateFinanceAllocationReportApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/finance/allocation-reports/${_id}`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

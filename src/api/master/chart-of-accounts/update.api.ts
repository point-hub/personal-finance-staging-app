import { apiRequest } from '@/utils/api';

import type { IMasterChartOfAccount } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<IMasterChartOfAccount>

export const updateMasterChartOfAccountApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/master/chart-of-accounts/${_id}`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

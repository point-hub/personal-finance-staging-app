import { apiRequest } from '@/utils/api';

import type { IMasterChartOfAccount } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IMasterChartOfAccount>

export const createMasterChartOfAccountApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/master/chart-of-accounts', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

import { apiRequest } from '@/utils/api';

import type { IMasterAllocation } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IMasterAllocation>

export const createMasterAllocationApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/master/allocations', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

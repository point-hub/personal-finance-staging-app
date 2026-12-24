import { apiRequest } from '@/utils/api';

import type { IMasterSupplier } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IMasterSupplier>

export const createMasterSupplierApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/master/suppliers', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

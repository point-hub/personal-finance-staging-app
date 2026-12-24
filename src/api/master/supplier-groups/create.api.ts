import { apiRequest } from '@/utils/api';

import type { IMasterSupplierGroup } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IMasterSupplierGroup>

export const createMasterSupplierGroupApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/master/supplier-groups', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

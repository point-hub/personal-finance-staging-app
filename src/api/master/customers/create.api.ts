import { apiRequest } from '@/utils/api';

import type { IMasterCustomer } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IMasterCustomer>

export const createMasterCustomerApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/master/customers', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

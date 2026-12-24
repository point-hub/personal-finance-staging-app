import { apiRequest } from '@/utils/api';

import type { IMasterCustomerGroup } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IMasterCustomerGroup>

export const createMasterCustomerGroupApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/master/customer-groups', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

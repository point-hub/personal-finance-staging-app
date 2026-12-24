import { apiRequest } from '@/utils/api';

import type { IMasterCustomer } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<IMasterCustomer>

export const updateMasterCustomerApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/master/customers/${_id}`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

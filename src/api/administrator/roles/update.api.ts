import { apiRequest } from '@/utils/api';

import type { IRole } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<IRole>

export const updateRoleApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/roles/${_id}`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

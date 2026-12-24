import { apiRequest } from '@/utils/api';

import type { IRole } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IRole>

export const createRoleApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/roles', payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

  return response.data;
};

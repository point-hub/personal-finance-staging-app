import { apiRequest } from '@/utils/api';

import type { IUser } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<Pick<IUser, 'name' | 'email' | 'username' | 'password' | 'notes'>> & { role_id: string }

export const createUserApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/users', payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

  return response.data;
};
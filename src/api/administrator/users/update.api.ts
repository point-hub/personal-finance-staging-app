import { apiRequest } from '@/utils/api';

import type { IUser } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<Pick<IUser, 'name' | 'notes'>> & { role_id?: string }

export const updateUserApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/users/${_id}`, payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

  return response.data;
};

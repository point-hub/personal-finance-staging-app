import { apiRequest } from '@/utils/api';

import type { IUser } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<Pick<IUser, 'username'>>

export const updateUsernameUserApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post(`/v1/users/${_id}/update-username`, payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

  return response.data;
};

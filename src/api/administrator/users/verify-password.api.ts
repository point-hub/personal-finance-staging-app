import { apiRequest } from '@/utils/api';

import type { IUser } from './types';

export type IPayload = Partial<Pick<IUser, 'password'>>

export const verifyPasswordApi = async (payload: IPayload): Promise<boolean> => {
  const response = await apiRequest.post('/v1/users/me/verify-password', payload);

  return response.data;
};

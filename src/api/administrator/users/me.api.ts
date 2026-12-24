import { apiRequest } from '@/utils/api';

import type { IUser } from './types';

export type IResponse = Pick<IUser, '_id' | 'username' | 'name' | 'email'> & {
  role?: {
    _id: string
    name: string
    permissions: string[]
  }
}

export const meApi = async (): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/users/me');

  return response.data;
};

import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IUser } from './types';

export type IUserResponse = Omit<IUser,
  | 'password'
  | 'role_id'
  | 'created_by_id'
  | 'updated_by_id'
> & {
  role?: {
    _id: string
    code: string
    name: string
    permissions: string[]
  }
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findUserApi = async (_id: string, signal?: AbortSignal): Promise<IUserResponse> => {
  const response = await apiRequest.get(`/v1/users/${_id}`, {
    signal,
  });

  return response.data;
};

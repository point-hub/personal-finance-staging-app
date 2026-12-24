import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IRole } from './types';

export type IRoleResponse = Omit<IRole,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findRoleApi = async (_id: string, signal?: AbortSignal): Promise<IRoleResponse> => {
  const response = await apiRequest.get(`/v1/roles/${_id}`, {
    signal,
  });

  return response.data;
};

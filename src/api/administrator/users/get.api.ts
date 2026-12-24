
import type { IAuthUser } from '@/stores/auth.store';
import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IUser } from './types';

export type IUserData = Omit<IUser,
  | 'password'
  | 'role_id'
  | 'created_by_id'
  | 'updated_by_id'
> & {
  role?: {
    _id: string;
    code: string;
    name: string;
    permissions: string[];
  };
  created_by?: IAuthUser;
  updated_by?: IAuthUser;
};

export interface IResponse {
  data: IUserData[];
  pagination: IPagination;
}

export const getUsersApi = async (query?: IQuery, signal?: AbortSignal): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/users', {
    params: {
      filter: query?.filter,
      search: query?.search,
      page: query?.page || 1,
      page_size: query?.page_size || 10,
      sort: query?.sort || '-_id',
    },
    signal,
  });

  return response.data;
};

import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IPermission } from './types';

export interface IResponse {
  data: IPermission[]
  pagination: IPagination
}

export const getPermissionsApi = async (query?: IQuery, signal?: AbortSignal): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/permissions', {
    params: {
      search: query?.search,
      page: query?.page || 1,
      page_size: query?.page_size || 100000,
      sort: query?.sort || '_id',
    },
    signal,
  });

  return response.data;
};

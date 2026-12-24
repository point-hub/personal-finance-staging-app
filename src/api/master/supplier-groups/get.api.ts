import type { IAuthUser } from '@/stores/auth.store';
import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IMasterSupplierGroup } from './types';

export type IMasterSupplierGroupData = Omit<IMasterSupplierGroup,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export interface IResponse {
  data: IMasterSupplierGroupData[]
  pagination: IPagination
}

export const getMasterSupplierGroupsApi = async (query?: IQuery, signal?: AbortSignal): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/master/supplier-groups', {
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

import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IMasterSupplierGroup } from './types';

export type IMasterSupplierGroupResponse = Omit<IMasterSupplierGroup,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findMasterSupplierGroupApi = async (_id: string, signal?: AbortSignal): Promise<IMasterSupplierGroupResponse> => {
  const response = await apiRequest.get(`/v1/master/supplier-groups/${_id}`, {
    signal,
  });

  return response.data;
};

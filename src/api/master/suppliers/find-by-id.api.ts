import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IMasterSupplierGroup } from '../supplier-groups/types';
import type { IMasterSupplier } from './types';

export type IMasterSupplierResponse = Omit<IMasterSupplier,
  | 'group_id'
  | 'created_by_id'
  | 'updated_by_id'
> & {
  group?: IMasterSupplierGroup
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findMasterSupplierApi = async (_id: string, signal?: AbortSignal): Promise<IMasterSupplierResponse> => {
  const response = await apiRequest.get(`/v1/master/suppliers/${_id}`, {
    signal,
  });

  return response.data;
};

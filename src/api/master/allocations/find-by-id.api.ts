import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IMasterAllocation } from './types';

export type IMasterAllocationResponse = Omit<IMasterAllocation,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findMasterAllocationApi = async (_id: string, signal?: AbortSignal): Promise<IMasterAllocationResponse> => {
  const response = await apiRequest.get(`/v1/master/allocations/${_id}`, {
    signal,
  });

  return response.data;
};

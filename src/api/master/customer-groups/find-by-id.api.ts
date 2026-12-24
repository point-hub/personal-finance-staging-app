import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IMasterCustomerGroup } from './types';

export type IMasterCustomerGroupResponse = Omit<IMasterCustomerGroup,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findMasterCustomerGroupApi = async (_id: string, signal?: AbortSignal): Promise<IMasterCustomerGroupResponse> => {
  const response = await apiRequest.get(`/v1/master/customer-groups/${_id}`, {
    signal,
  });

  return response.data;
};

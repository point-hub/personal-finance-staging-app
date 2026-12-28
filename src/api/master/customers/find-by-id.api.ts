import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IMasterCustomerGroup } from '../customer-groups/types';
import type { IMasterCustomer } from './types';

export type IMasterCustomerResponse = Omit<IMasterCustomer,
  | 'group_id'
  | 'created_by_id'
  | 'updated_by_id'
> & {
  group?: IMasterCustomerGroup
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findMasterCustomerApi = async (_id: string, signal?: AbortSignal): Promise<IMasterCustomerResponse> => {
  const response = await apiRequest.get(`/v1/master/customers/${_id}`, {
    signal,
  });

  return response.data;
};

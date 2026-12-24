import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IMasterChartOfAccount } from './types';

export type IMasterChartOfAccountResponse = Omit<IMasterChartOfAccount,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findMasterChartOfAccountApi = async (_id: string, signal?: AbortSignal): Promise<IMasterChartOfAccountResponse> => {
  const response = await apiRequest.get(`/v1/master/chart-of-accounts/${_id}`, {
    signal,
  });

  return response.data;
};

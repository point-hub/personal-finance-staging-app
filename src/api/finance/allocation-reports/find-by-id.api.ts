import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IFinanceAllocationReport } from './types';

export type IFinanceAllocationReportResponse = Omit<IFinanceAllocationReport,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findFinanceAllocationReportApi = async (_id: string, signal?: AbortSignal): Promise<IFinanceAllocationReportResponse> => {
  const response = await apiRequest.get(`/v1/finance/allocation-reports/${_id}`, {
    signal,
  });

  return response.data;
};

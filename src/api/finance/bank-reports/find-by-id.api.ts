import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IFinanceBankReport } from './types';

export type IFinanceBankReportResponse = Omit<IFinanceBankReport,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findFinanceBankReportApi = async (_id: string, signal?: AbortSignal): Promise<IFinanceBankReportResponse> => {
  const response = await apiRequest.get(`/v1/finance/bank-reports/${_id}`, {
    signal,
  });

  return response.data;
};

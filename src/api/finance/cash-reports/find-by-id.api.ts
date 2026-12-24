import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IFinanceCashReport } from './types';

export type IFinanceCashReportResponse = Omit<IFinanceCashReport,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findFinanceCashReportApi = async (_id: string, signal?: AbortSignal): Promise<IFinanceCashReportResponse> => {
  const response = await apiRequest.get(`/v1/finance/cash-reports/${_id}`, {
    signal,
  });

  return response.data;
};

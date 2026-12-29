import type { IAuthUser } from '@/stores/auth.store';
import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IFinanceCashPayment } from './types';

export type IFinanceCashPaymentData = Omit<IFinanceCashPayment,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
  contact?: {
    type: string
    _id: string
    code: string
    name: string
  }
  cash_account?: {
    type: string
    _id: string
    code: string
    name: string
  }
}

export interface IResponse {
  data: IFinanceCashPaymentData[]
  pagination: IPagination
}

export const getFinanceCashPaymentsApi = async (query?: IQuery, signal?: AbortSignal): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/finance/cash-payments/cash-bank-report', {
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

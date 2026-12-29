import type { IAuthUser } from '@/stores/auth.store';
import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IFinanceBankPayment } from './types';

export type IFinanceBankPaymentData = Omit<IFinanceBankPayment,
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
  bank_account?: {
    type: string
    _id: string
    code: string
    name: string
  }
}

export interface IResponse {
  data: IFinanceBankPaymentData[]
  pagination: IPagination
}

export const getFinanceBankPaymentsApi = async (query?: IQuery, signal?: AbortSignal): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/finance/bank-payments', {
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

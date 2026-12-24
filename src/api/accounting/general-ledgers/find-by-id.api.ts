import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IAccountingGeneralLedger } from './types';

export type IAccountingGeneralLedgerResponse = Omit<IAccountingGeneralLedger,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findAccountingGeneralLedgerApi = async (_id: string, signal?: AbortSignal): Promise<IAccountingGeneralLedgerResponse> => {
  const response = await apiRequest.get(`/v1/accounting/general-ledgers/${_id}`, {
    signal,
  });

  return response.data;
};

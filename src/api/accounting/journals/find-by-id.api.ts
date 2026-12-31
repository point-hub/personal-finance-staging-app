import type { IAuthUser } from '@/stores/auth.store';
import { apiRequest } from '@/utils/api';

import type { IAccountingJournal } from './types';

export type IAccountingJournalResponse = Omit<IAccountingJournal,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export const findAccountingJournalApi = async (_id: string, signal?: AbortSignal): Promise<IAccountingJournalResponse> => {
  const response = await apiRequest.get(`/v1/accounting/journals/${_id}`, {
    signal,
  });

  return response.data;
};

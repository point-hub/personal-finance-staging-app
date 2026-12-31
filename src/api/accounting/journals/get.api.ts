import type { IAuthUser } from '@/stores/auth.store';
import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IAccountingJournal } from './types';

export type IAccountingJournalData = Omit<IAccountingJournal,
  | 'created_by_id'
  | 'updated_by_id'
> & {
  created_by?: IAuthUser
  updated_by?: IAuthUser
}

export interface IResponse {
  data: IAccountingJournalData[]
  pagination: IPagination
}

export const getAccountingJournalsApi = async (query?: IQuery, signal?: AbortSignal): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/accounting/journals', {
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

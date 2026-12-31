import { apiRequest } from '@/utils/api';

import type { IAccountingJournal } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IAccountingJournal>

export const createAccountingJournalApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/accounting/journals', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

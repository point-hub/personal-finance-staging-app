import { apiRequest } from '@/utils/api';

import type { IAccountingJournal } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<IAccountingJournal>

export const updateAccountingJournalApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/accounting/journals/${_id}`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

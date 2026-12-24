import { apiRequest } from '@/utils/api';

import type { IAccountingGeneralLedger } from './types';

export interface IResponse {
  inserted_id: string
}

export type IPayload = Partial<IAccountingGeneralLedger>

export const createAccountingGeneralLedgerApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/accounting/general-ledgers', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

import { apiRequest } from '@/utils/api';

import type { IAccountingGeneralLedger } from './types';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export type IPayload = Partial<IAccountingGeneralLedger>

export const updateAccountingGeneralLedgerApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch(`/v1/accounting/general-ledgers/${_id}`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

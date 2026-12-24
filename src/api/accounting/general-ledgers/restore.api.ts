import { apiRequest } from '@/utils/api';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export interface IPayload {
  reason?: string
}

export const restoreAccountingGeneralLedgerApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post(`/v1/accounting/general-ledgers/${_id}/restore`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

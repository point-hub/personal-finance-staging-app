import { apiRequest } from '@/utils/api';

export interface IResponse {
  deleted_count: number
}

export interface IPayload {
  reason?: string
}

export const deleteAccountingGeneralLedgerApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.delete(`/v1/accounting/general-ledgers/${_id}`, {
    data: payload,
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

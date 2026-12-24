import { apiRequest } from '@/utils/api';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export interface IPayload {
  reason?: string
}

export const restoreMasterChartOfAccountApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post(`/v1/master/chart-of-accounts/${_id}/restore`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

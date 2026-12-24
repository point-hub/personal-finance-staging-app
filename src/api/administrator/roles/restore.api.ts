import { apiRequest } from '@/utils/api';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export interface IPayload {
  reason?: string
}

export const restoreRoleApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post(`/v1/roles/${_id}/restore`, payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

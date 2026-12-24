import { apiRequest } from '@/utils/api';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export interface IPayload {
  current_password?: string
  new_password?: string
}

export const updatePasswordUserApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post(`/v1/users/${_id}/update-password`, payload, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

  return response.data;
};

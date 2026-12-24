import { apiRequest } from '@/utils/api';

export interface IPayload {
  code?: string
  password?: string
}

export interface IResponse {
  matched_count: number
  modified_count: number
}

export const resetPasswordApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/auth/reset-password', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

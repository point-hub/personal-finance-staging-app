import { apiRequest } from '@/utils/api';

export interface IPayload {
  email?: string
}

interface IResponse {
  matched_count: string
  modified_count: string
}

export const requestPasswordApi = async (payload: IPayload, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/auth/request-password', payload, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

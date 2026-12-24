import { apiRequest } from '@/utils/api';

export interface IPayload {
  email?: string
}

export interface IResponse {
  email: string
}

export const requestEmailVerificationApi = async (payload: IPayload): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/auth/request-email-verification', payload);

  return response.data;
};

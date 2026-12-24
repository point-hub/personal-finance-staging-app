import { apiRequest } from '@/utils/api';

export interface IPayload {
  code?: string
}

export interface IResponse {
  email: string
}

export const verifyEmailApi = async (payload: IPayload): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/auth/verify-email', payload);

  return response.data;
};

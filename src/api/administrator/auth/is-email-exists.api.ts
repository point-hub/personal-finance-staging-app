import { apiRequest } from '@/utils/api';

export interface IPayload {
  email?: string
}

export interface IResponse {
  exists: boolean
}

export const isEmailExistsApi = async (payload: IPayload): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/auth/is-email-exists', payload);

  return response.data;
};

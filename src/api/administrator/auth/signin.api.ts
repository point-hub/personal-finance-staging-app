import { apiRequest } from '@/utils/api';

export interface IPayload {
  username?: string
  password?: string
  remember_me?: boolean
}

export interface IResponse {
  _id: string
  username: string
  name: string
  email: string
  role?: {
    _id: string
    name: string
    permissions: string[]
  }
}

export const signinApi = async (payload: IPayload): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/auth/signin', payload);

  return response.data;
};

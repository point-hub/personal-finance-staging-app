import { apiRequest } from '@/utils/api';

export interface IPayload {
  username: string
  email: string
  password: string
}

export interface IResponse {
  inserted_id: string
  user: {
    _id: string
    username: string
    email: string
  },
}

export const signupApi = async (payload: IPayload): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/auth/signup', payload);

  return response.data;
};

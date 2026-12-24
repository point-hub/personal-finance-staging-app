import { apiRequest } from '@/utils/api';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export const updateLastSeenUserApi = async (): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/users/update-last-seen');

  return response.data;
};

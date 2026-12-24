import { apiRequest } from '@/utils/api';

export const findSettingByUserApi = async <T>(key: string): Promise<T> => {
  const response = await apiRequest.get('/v1/settings/by-user/' + key);

  return response.data;
};

import { apiRequest } from '@/utils/api';

export const findSettingGlobalApi = async <T>(): Promise<T> => {
  const response = await apiRequest.get('/v1/settings/global');

  return response.data;
};

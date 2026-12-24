import { apiRequest } from '@/utils/api';

export interface IResponse {
  matched_count: string
  modified_count: string
}

export const updateSettingByUserApi = async <T>(key: string, value: T, idempotencyKey: string): Promise<IResponse> => {
  const response = await apiRequest.patch('/v1/settings/by-user/' + key, value, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });

  return response.data;
};

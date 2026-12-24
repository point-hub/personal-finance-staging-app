import { apiRequest } from '@/utils/api';

export interface IResponse {
  deleted_count: number
}

export interface IPayload {
  reason?: string
}

export const deleteUserApi = async (_id: string, payload: IPayload, idempotencyKey: string): Promise<IResponse | undefined> => {
  const response = await apiRequest.delete(`/v1/users/${_id}`, {
    data: payload,
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
  if (response.status === 200) {
    return response.data;
  }
};

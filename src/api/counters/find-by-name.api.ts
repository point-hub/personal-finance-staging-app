import { apiRequest } from '@/utils/api';

import type { ICounter } from './types';

export const findByNameCounterApi = async (name: string): Promise<ICounter> => {
  const response = await apiRequest.get('/v1/counters/by-name', {
    params: {
      name,
    },
  });

  return response.data;
};

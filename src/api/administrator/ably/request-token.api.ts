import type { TokenDetails, TokenParams } from 'ably';

import { apiRequest } from '@/utils/api';

export const requestTokenAblyApi = async (params: TokenParams): Promise<TokenDetails> => {
  const response = await apiRequest.post('/v1/ably/token', params);

  return response.data;
};

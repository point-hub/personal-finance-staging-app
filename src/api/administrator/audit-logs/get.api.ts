import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IAuditLog } from './types';

export type IAuditLogData = IAuditLog

export interface IResponse {
  data: IAuditLogData[]
  pagination: IPagination
}

export const getAuditLogsApi = async (query?: IQuery): Promise<IResponse> => {
  const response = await apiRequest.get('/v1/audit-logs', {
    params: {
      filter: query?.filter,
      search: query?.search,
      group_by_operation_id: query?.group_by_operation_id,
      page: query?.page || 1,
      page_size: query?.page_size || 10,
      sort: query?.sort || '-_id',
    },
  });

  return response.data;
};

import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

import type { IAuditLog } from './types';

export type IFieldHistory = Omit<IAuditLog, 'changes'> & {
  field: string
  before: unknown
  after: unknown
}

export interface IResponse {
  data: IFieldHistory[]
  pagination: IPagination
}

export const getFieldHistoriesApi = async (query?: IQuery): Promise<IResponse> => {
  const response = await apiRequest.get(`/v1/audit-logs/${query?.filter?.entity_id}/field-histories`, {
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

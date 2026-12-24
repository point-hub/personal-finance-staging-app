import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface IFieldSummary {
  actor_id: string
  actor_name: string
  field: string
  newest_created_at: string
}

export interface IResponse {
  data: IFieldSummary[]
  pagination: IPagination
}

export const getFieldsSummaryApi = async (query?: IQuery): Promise<IResponse> => {
  const response = await apiRequest.get(`/v1/audit-logs/${query?.filter?.entity_id}/fields-summary`, {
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

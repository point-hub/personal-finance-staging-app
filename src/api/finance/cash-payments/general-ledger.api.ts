import { apiRequest } from '@/utils/api';

export interface IGeneralLedgerRow {
  _id: string
  row_id: string
  source: 'cash' | 'bank'
  date: string
  code: string
  description?: string
  offset_account: { _id: string, code: string, name: string } | null
  debit: number
  credit: number
  balance: number
}

export interface IGeneralLedgerResponse {
  data: IGeneralLedgerRow[]
  opening_balance: number
  total_debit: number
  total_credit: number
  closing_balance: number
  pagination: { page: number, page_size: number, page_count: number, total_document: number }
}

export interface IGeneralLedgerParams {
  account_id: string
  date_from?: string
  date_to?: string
  page?: number
  page_size?: number
}

export const getGeneralLedgerApi = async (
  query: IGeneralLedgerParams,
  signal?: AbortSignal,
): Promise<IGeneralLedgerResponse> => {
  const response = await apiRequest.get('/v1/finance/cash-payments/general-ledger', {
    params: {
      filter: {
        account_id: query.account_id,
        date_from: query.date_from,
        date_to: query.date_to,
      },
      page: query.page || 1,
      page_size: query.page_size || 10,
    },
    signal,
  });

  return response.data;
};
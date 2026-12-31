import type { IUserReference } from '@/api/administrator/users/types';

export interface IAccountingJournal {
  _id: string
  date: string
  source_type: string
  source: { _id: string, code: string, name: string }
  description?: string
  debit: number
  credit: number
  status: 'posted' | 'reversed' | 'reversal'
  chart_of_account?: { _id: string, code: string, name: string }
  allocation?: { _id: string, code: string, name: string }
  created_at?: string
  created_by?: IUserReference
}
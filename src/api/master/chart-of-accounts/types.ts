import type { IUserReference } from '@/api/administrator/users/types';

export interface IMasterChartOfAccount {
  _id: string
  parent_id?: string | null // not set for root accounts
  parent?: {
    code: string
    name: string
  }
  ancestors: string[]
  code: string
  name: string
  account_role?: string
  normal_balance: 'debit' | 'credit'
  approval_status: 'pending' | 'approved' | 'rejected'
  is_postable: boolean
  is_private: boolean
  subledger?: string
  notes?: string
  is_archived: boolean
  created_at: string
  created_by?: IUserReference
  updated_at: string
  updated_by?: IUserReference
}

export interface IFinanceCashPaymentDetail {
  row_id: string
  account_id: string | null
  allocation_id: string | null
  description: string
  amount: number | null
}

export interface IFinanceCashPayment {
  _id: string
  date: string
  code: string
  contact_id: string
  contact_type: string
  cash_account_id: string
  total: number
  details: IFinanceCashPaymentDetail
  notes?: string
  is_archived: boolean
  created_at: string
  created_by_id: string
  updated_at: string
  updated_by_id: string
}

export interface ICreateFinanceCashPayment {
  date: string
  code: string
  contact_id: string
  contact_type: string
  cash_account_id: string
  total: number
  notes: string
  details: IFinanceCashPaymentDetail
}

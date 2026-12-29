export interface IFinanceCashPaymentDetail {
  row_id: string
  account_id?: string
  account?: {
    _id: string
    code: string
    name: string
  }
  allocation_id?: string
  allocation?: {
    _id: string
    code: string
    name: string
  }
  description?: string
  amount?: number
}

export interface IFinanceCashPayment {
  _id: string
  type: string
  date: string
  code: string
  contact_id: string
  contact_type: string
  contact?: {
    type: string
    _id: string
    code: string
    name: string
  }
  cash_account_id: string
  cash_account?: {
    _id: string
    code: string
    name: string
  }
  received: number
  disbursed: number
  details: IFinanceCashPaymentDetail[]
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
  received: number
  disbursed: number
  notes: string
  details: IFinanceCashPaymentDetail[]
}

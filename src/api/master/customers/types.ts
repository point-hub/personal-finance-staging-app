export interface IMasterCustomer {
  _id: string
  code: string
  name: string
  email?: string
  phone?: string
  address?: string
  group?: {
    name: string
  }
  notes?: string
  is_archived: boolean
  created_at: string
  created_by_id: string
  updated_at: string
  updated_by_id: string
}

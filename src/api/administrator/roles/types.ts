export interface IRole {
  _id: string
  name: string
  permissions: string[]
  is_archived: boolean
  created_at: string
  created_by_id: string
  notes?: string
}
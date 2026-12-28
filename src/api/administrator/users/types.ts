export interface IUser {
  _id: string
  username: string
  name: string
  email: string
  password: string
  is_archived: boolean
  created_at: string
  updated_at: string
  created_by_id?: string
  updated_by_id?: string
  role_id?: string
  notes?: string
}

export interface IUserReference {
  _id: string
  username: string
  name: string
  email: string
}
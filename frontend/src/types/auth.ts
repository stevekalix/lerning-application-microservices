export type Credentials = { email: string; password: string }
export interface User {
  id: number
  email: string
  role: 'STUDENT' | 'ADMIN'
  expiresAt: number
  name?: string
  demo?: boolean
}

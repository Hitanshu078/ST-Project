export type AdminUserRole = 'PI' | 'COORDINATOR' | 'PEC' | 'ADMIN'

export interface UserSummaryDTO {
  userId: string
  name: string
  email: string
  role: AdminUserRole
  accessEnabled: boolean
  createdAt: string
}

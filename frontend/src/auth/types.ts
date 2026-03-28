export type Role = 'Admin' | 'Coordinator' | 'PEC' | 'PI'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
}

export interface LoginInput {
  email: string
  password: string
}

export interface SignupInput extends LoginInput {
  name: string
  role: Role
  expertiseArea?: string
}

export const ROLE_OPTIONS: Array<Role> = ['Admin', 'Coordinator', 'PEC', 'PI']

export const roleHomePath: Record<
  Role,
  '/admin' | '/coordinator' | '/pec' | '/pi'
> = {
  Admin: '/admin',
  Coordinator: '/coordinator',
  PEC: '/pec',
  PI: '/pi',
}

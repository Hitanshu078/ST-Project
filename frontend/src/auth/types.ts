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

export type SignupResult =
  | {
      ok: true
      pendingVerification: false
      user: AuthUser
    }
  | {
      ok: true
      pendingVerification: true
    }
  | {
      ok: false
      error: string
    }

export type LoginResult =
  | {
      ok: true
      user: AuthUser
    }
  | {
      ok: false
      error: string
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

import { redirect } from '@tanstack/react-router'
import type { AuthApi } from './context'
import type { Role } from './types'

export function requireAuthenticated(auth: AuthApi, redirectTo: string) {
  if (typeof window === 'undefined') {
    return
  }

  if (!auth.isAuthenticated()) {
    throw redirect({
      to: '/login',
      search: {
        redirect: redirectTo,
      },
    })
  }
}

export function requireRole(auth: AuthApi, role: Role) {
  if (typeof window === 'undefined') {
    return
  }

  if (!auth.hasRole(role)) {
    throw redirect({
      to: '/unauthorized',
    })
  }
}

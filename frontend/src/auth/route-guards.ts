import { redirect } from '@tanstack/react-router'
import { getServerAuthState } from './server-auth'
import type { AuthApi } from './context'
import type { AuthServiceRole } from './server-auth'
import type { Role } from './types'

const roleToAuthServiceRole: Record<Role, AuthServiceRole> = {
  Admin: 'ADMIN',
  Coordinator: 'COORDINATOR',
  PEC: 'PEC',
  PI: 'PI',
}

export async function requireServerRole(
  requiredRole: Role,
  redirectTo: string,
) {
  const authState = await getServerAuthState()

  if (!authState.authenticated) {
    if (authState.pendingVerification) {
      throw redirect({
        to: '/pending-verification',
      })
    }

    throw redirect({
      to: '/login',
      search: {
        redirect: redirectTo,
      },
    })
  }

  if (authState.role !== roleToAuthServiceRole[requiredRole]) {
    throw redirect({
      to: '/unauthorized',
    })
  }
}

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

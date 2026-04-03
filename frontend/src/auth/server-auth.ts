import { createServerFn } from '@tanstack/react-start'

export type AuthServiceRole = 'PI' | 'PEC' | 'COORDINATOR' | 'ADMIN'

interface AuthMePayload {
  userId: string
  role: string
  name?: string
  email?: string
}

export type ServerAuthState =
  | { authenticated: false; pendingVerification?: boolean }
  | {
      authenticated: true
      userId: string
      role: AuthServiceRole
      name?: string
      email?: string
    }

function isAuthServiceRole(role: unknown): role is AuthServiceRole {
  return (
    role === 'PI' ||
    role === 'PEC' ||
    role === 'COORDINATOR' ||
    role === 'ADMIN'
  )
}

export const getServerAuthState = createServerFn({ method: 'GET' }).handler(
  async (): Promise<ServerAuthState> => {
    try {
      const { getRequest, getRequestHeader } =
        await import('@tanstack/react-start/server')

      const request = getRequest()
      const cookieHeader = getRequestHeader('cookie')

      const response = await fetch(new URL('/auth/me', request.url), {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        cache: 'no-store',
      })

      if (!response.ok) {
        if (response.status === 403) {
          return { authenticated: false, pendingVerification: true }
        }

        return { authenticated: false }
      }

      const payload = (await response
        .json()
        .catch(() => null)) as AuthMePayload | null

      if (
        !payload ||
        typeof payload.userId !== 'string' ||
        !isAuthServiceRole(payload.role)
      ) {
        return { authenticated: false }
      }

      return {
        authenticated: true,
        userId: payload.userId,
        role: payload.role,
        name: typeof payload.name === 'string' ? payload.name : undefined,
        email: typeof payload.email === 'string' ? payload.email : undefined,
      }
    } catch {
      return { authenticated: false }
    }
  },
)

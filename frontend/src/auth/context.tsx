import { createContext, useContext, useMemo, useSyncExternalStore } from 'react'
import type {
  AuthUser,
  LoginInput,
  LoginResult,
  Role,
  SignupInput,
  SignupResult,
} from './types'

let initialized = false
let currentUser: AuthUser | null = null
const listeners = new Set<() => void>()

function emitAuthChange() {
  listeners.forEach((listener) => listener())
}

/**
 * Initialize auth state by checking the session cookie via /auth/me
 */
async function initializeAuth() {
  if (initialized) return

  try {
    const res = await fetch('/auth/me', {
      credentials: 'include',
    })

    if (res.ok) {
      const data = await res.json()

      let formattedRole: Role = 'PI'
      if (data.role === 'COORDINATOR') formattedRole = 'Coordinator'
      else if (data.role === 'ADMIN') formattedRole = 'Admin'
      else if (data.role === 'PEC') formattedRole = 'PEC'

      currentUser = {
        id: data.userId || String(Date.now()),
        name: data.name,
        email: data.email || '',
        role: formattedRole,
      }
    } else {
      currentUser = null
    }
  } catch (err) {
    console.error('Auth initialization failed:', err)
    currentUser = null
  } finally {
    initialized = true
    emitAuthChange()
  }
}

// Start initialization immediately
if (typeof window !== 'undefined') {
  initializeAuth()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return currentUser
}

function getServerSnapshot() {
  return null
}

function isAuthenticated() {
  return currentUser !== null
}

function getUser() {
  return currentUser
}

function hasRole(role: Role) {
  return currentUser?.role === role
}

function hasAnyRole(roles: Array<Role>) {
  const userRole = currentUser?.role
  if (!userRole) return false
  return roles.includes(userRole)
}

async function signup(input: SignupInput): Promise<SignupResult> {
  try {
    const res = await fetch('/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
        role: input.role.toUpperCase(),
        expertiseArea: input.expertiseArea || undefined,
      }),
    })

    if (!res.ok) {
      let errorMessage = 'Failed to create account.'
      try {
        const errBody = await res.json()
        if (errBody.error) {
          errorMessage = errBody.error
        } else if (
          typeof errBody === 'object' &&
          Object.keys(errBody).length > 0
        ) {
          const messages = Object.values(errBody).filter(
            (msg) => typeof msg === 'string',
          )
          if (messages.length > 0) {
            errorMessage = messages.join(', ')
          }
        }
      } catch (e) {}
      return { ok: false as const, error: errorMessage }
    }

    const data = await res.json()

    let formattedRole: Role = 'PI'
    if (data.role === 'COORDINATOR') formattedRole = 'Coordinator'
    else if (data.role === 'ADMIN') formattedRole = 'Admin'
    else if (data.role === 'PEC') formattedRole = 'PEC'

    // Non-admin signups remain disabled until admin verification.
    if (formattedRole !== 'Admin') {
      currentUser = null
      emitAuthChange()

      return {
        ok: true as const,
        pendingVerification: true,
      }
    }

    currentUser = {
      id: data.userId || String(Date.now()),
      name: data.name,
      email: input.email,
      role: formattedRole,
    }

    emitAuthChange()

    return {
      ok: true as const,
      pendingVerification: false,
      user: currentUser,
    }
  } catch (err) {
    return {
      ok: false as const,
      error: 'Network error. Could not reach the authentication server.',
    }
  }
}

async function login(input: LoginInput): Promise<LoginResult> {
  try {
    const res = await fetch('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    })

    if (!res.ok) {
      let errorMessage = 'Invalid email or password.'
      try {
        const errBody = await res.json()
        if (errBody.error) errorMessage = errBody.error
      } catch (e) {}
      return { ok: false as const, error: errorMessage }
    }

    const data = await res.json()

    let formattedRole: Role = 'PI'
    if (data.role === 'COORDINATOR') formattedRole = 'Coordinator'
    else if (data.role === 'ADMIN') formattedRole = 'Admin'
    else if (data.role === 'PEC') formattedRole = 'PEC'

    currentUser = {
      id: data.userId || String(Date.now()),
      name: data.name,
      email: input.email,
      role: formattedRole,
    }

    emitAuthChange()

    return {
      ok: true as const,
      user: currentUser,
    }
  } catch (err) {
    return {
      ok: false as const,
      error: 'Network error. Could not reach the authentication server.',
    }
  }
}

async function logout() {
  try {
    await fetch('/auth/logout', {
      method: 'POST',
      credentials: 'include',
    })
  } catch (err) {
    console.error('Logout failed:', err)
  } finally {
    currentUser = null
    emitAuthChange()
  }
}

export interface AuthApi {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => AuthUser | null
  isAuthenticated: () => boolean
  getUser: () => AuthUser | null
  hasRole: (role: Role) => boolean
  hasAnyRole: (roles: Array<Role>) => boolean
  signup: (input: SignupInput) => Promise<SignupResult>
  login: (input: LoginInput) => Promise<LoginResult>
  logout: () => void
}

export const authApi: AuthApi = {
  subscribe,
  getSnapshot,
  isAuthenticated,
  getUser,
  hasRole,
  hasAnyRole,
  signup,
  login,
  logout,
}

interface AuthContextValue {
  user: ReturnType<typeof authApi.getSnapshot>
  isAuthenticated: boolean
  login: (input: LoginInput) => ReturnType<typeof authApi.login>
  signup: (input: SignupInput) => ReturnType<typeof authApi.signup>
  logout: () => void
  hasRole: (role: Role) => boolean
  hasAnyRole: (roles: Array<Role>) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    authApi.subscribe,
    authApi.getSnapshot,
    getServerSnapshot,
  )

  const value = useMemo<AuthContextValue>(() => {
    return {
      user: snapshot,
      isAuthenticated: snapshot !== null,
      login: (input) => authApi.login(input),
      signup: (input) => authApi.signup(input),
      logout: () => authApi.logout(),
      hasRole: (role) => authApi.hasRole(role),
      hasAnyRole: (roles) => authApi.hasAnyRole(roles),
    }
  }, [snapshot])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}

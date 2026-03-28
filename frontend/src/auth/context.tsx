import { createContext, useContext, useMemo, useSyncExternalStore } from 'react'
import type { AuthUser, LoginInput, Role, SignupInput } from './types'

const SESSION_KEY = 'sehra.auth.session'


let hydrated = false
let currentUser: AuthUser | null = null
const listeners = new Set<() => void>()

function emitAuthChange() {
  listeners.forEach((listener) => listener())
}


function saveSession(user: AuthUser | null) {
  if (user) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } else {
    window.localStorage.removeItem(SESSION_KEY)
  }
}

function hydrate() {
  if (hydrated) {
    return
  }

  hydrated = true
  const rawSession = window.localStorage.getItem(SESSION_KEY)
  if (!rawSession) {
    currentUser = null
    return
  }

  try {
    currentUser = JSON.parse(rawSession) as AuthUser
  } catch {
    currentUser = null
  }
}

function subscribe(listener: () => void) {
  hydrate()
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  hydrate()
  return currentUser
}

function getServerSnapshot() {
  return null
}

function isAuthenticated() {
  hydrate()
  return currentUser !== null
}

function getUser() {
  hydrate()
  return currentUser
}

function hasRole(role: Role) {
  hydrate()
  return currentUser?.role === role
}

function hasAnyRole(roles: Array<Role>) {
  hydrate()
  const userRole = currentUser?.role

  if (!userRole) {
    return false
  }

  return roles.includes(userRole)
}

async function signup(input: SignupInput) {
  try {
    const res = await fetch('/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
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
        } else if (typeof errBody === 'object' && Object.keys(errBody).length > 0) {
            // Concatenate all field-level validation errors from Spring Boot
            const messages = Object.values(errBody).filter(msg => typeof msg === 'string')
            if (messages.length > 0) {
                errorMessage = messages.join(', ')
            }
        }
      } catch (e) {
        // Ignored
      }
      return {
        ok: false as const,
        error: errorMessage,
      }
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

    window.localStorage.setItem('sehra.auth.token', data.token)
    saveSession(currentUser)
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

async function login(input: LoginInput) {
  try {
    const res = await fetch('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }),
    })

    if (!res.ok) {
      let errorMessage = 'Invalid email or password.'
      try {
        const errBody = await res.json()
        if (errBody.error) {
            errorMessage = errBody.error
        }
      } catch (e) {
        // Ignored
      }
      return {
        ok: false as const,
        error: errorMessage,
      }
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

    window.localStorage.setItem('sehra.auth.token', data.token)
    saveSession(currentUser)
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

function logout() {
  currentUser = null
  saveSession(null)
  window.localStorage.removeItem('sehra.auth.token')
  emitAuthChange()
}

export interface AuthApi {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => AuthUser | null
  isAuthenticated: () => boolean
  getUser: () => AuthUser | null
  hasRole: (role: Role) => boolean
  hasAnyRole: (roles: Array<Role>) => boolean
  signup: (input: SignupInput) => Promise<
    | {
        ok: true
        user: AuthUser
      }
    | {
        ok: false
        error: string
      }
  >
  login: (input: LoginInput) => Promise<
    | {
        ok: true
        user: AuthUser
      }
    | {
        ok: false
        error: string
      }
  >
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

import { createContext, useContext, useMemo, useSyncExternalStore } from 'react'
import type { AuthUser, LoginInput, Role, SignupInput } from './types'

const SESSION_KEY = 'sehra.auth.session'
const USERS_KEY = 'sehra.auth.users'

interface StoredUser extends AuthUser {
  password: string
}

function isBrowser() {
  return typeof window !== 'undefined'
}

function toAuthUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

let hydrated = false
let currentUser: AuthUser | null = null
const listeners = new Set<() => void>()

function emitAuthChange() {
  listeners.forEach((listener) => listener())
}

function loadUsers(): Array<StoredUser> {
  if (!isBrowser()) {
    return []
  }

  const rawUsers = window.localStorage.getItem(USERS_KEY)
  if (!rawUsers) {
    return []
  }

  try {
    return JSON.parse(rawUsers) as Array<StoredUser>
  } catch {
    return []
  }
}

function saveUsers(users: Array<StoredUser>) {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function saveSession(user: AuthUser | null) {
  if (!isBrowser()) {
    return
  }

  if (user) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } else {
    window.localStorage.removeItem(SESSION_KEY)
  }
}

function hydrate() {
  if (hydrated || !isBrowser()) {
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

function signup(input: SignupInput) {
  const normalizedEmail = input.email.trim().toLowerCase()
  const users = loadUsers()

  if (users.some((user) => user.email === normalizedEmail)) {
    return {
      ok: false as const,
      error: 'User already exists for this email.',
    }
  }

  const newUser: StoredUser = {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : String(Date.now()),
    name: input.name.trim(),
    email: normalizedEmail,
    password: input.password,
    role: input.role,
  }

  users.push(newUser)
  saveUsers(users)

  currentUser = toAuthUser(newUser)
  saveSession(currentUser)
  emitAuthChange()

  return {
    ok: true as const,
    user: currentUser,
  }
}

function login(input: LoginInput) {
  const normalizedEmail = input.email.trim().toLowerCase()
  const users = loadUsers()

  const matchedUser = users.find(
    (user) =>
      user.email === normalizedEmail && user.password === input.password,
  )

  if (!matchedUser) {
    return {
      ok: false as const,
      error: 'Invalid email or password.',
    }
  }

  currentUser = toAuthUser(matchedUser)
  saveSession(currentUser)
  emitAuthChange()

  return {
    ok: true as const,
    user: currentUser,
  }
}

function logout() {
  currentUser = null
  saveSession(null)
  emitAuthChange()
}

export interface AuthApi {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => AuthUser | null
  isAuthenticated: () => boolean
  getUser: () => AuthUser | null
  hasRole: (role: Role) => boolean
  hasAnyRole: (roles: Array<Role>) => boolean
  signup: (input: SignupInput) =>
    | {
        ok: true
        user: AuthUser
      }
    | {
        ok: false
        error: string
      }
  login: (input: LoginInput) =>
    | {
        ok: true
        user: AuthUser
      }
    | {
        ok: false
        error: string
      }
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

import * as React from 'react'
import { api, type ApiSuccess } from '@/lib/api'

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  roles: string[]
  permissions: string[]
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
  hasPermission: (code: string) => boolean
  hasRole: (role: string) => boolean
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [loading, setLoading] = React.useState(true)

  const refresh = React.useCallback(async () => {
    const res = await api.get<ApiSuccess<{ user: AuthUser }>>('/auth/me')
    setUser(res.data.data.user)
  }, [])

  React.useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        try {
          await refresh()
        } catch {
          await api.post('/auth/refresh')
          await refresh()
        }
      } catch {
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [refresh])

  const login = async (email: string, password: string) => {
    const res = await api.post<ApiSuccess<{ user: AuthUser }>>('/auth/login', {
      email,
      password,
    })
    setUser(res.data.data.user)
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
    }
  }

  const hasPermission = (code: string) => {
    if (!user) return false
    if (user.roles.includes('Owner')) return true
    return user.permissions.includes(code)
  }

  const hasRole = (role: string) => !!user?.roles.includes(role)

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, refresh, hasPermission, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

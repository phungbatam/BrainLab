import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  createDemoSession,
  login as loginService,
  readSession,
  refreshSession,
  saveSession,
  verifySession,
  clearLoginAttempts,
  type AuthSession,
  type AuthUser,
  type LoginResult,
} from '../services/authService'
import { readDisabledAccounts } from '../services/adminService'

interface AuthContextValue {
  user: AuthUser | null
  session: AuthSession | null
  sessionExpiresAt: number | null
  login: (identifier: string, password: string) => Promise<LoginResult>
  loginDemo: () => boolean
  logout: (reason?: string) => void
  logoutReason: string
  refreshSession: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const IDLE_MS = 30 * 60 * 1000
const WARNING_MS = 60 * 1000

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readSession())
  const [logoutReason, setLogoutReason] = useState('')

  const logout = (reason = '') => {
    setSession(null)
    saveSession(null)
    clearLoginAttempts()
    setLogoutReason(reason)
  }

  const refresh = () => {
    setSession((current) => {
      if (!verifySession(current)) {
        if (current) logout('Phiên đăng nhập đã hết hạn.')
        return null
      }
      const next = refreshSession(current)
      saveSession(next)
      return next
    })
  }

  useEffect(() => {
    if (!session) return
    const activityEvents: Array<keyof WindowEventMap> = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll']
    let warningShown = false

    const onActivity = () => {
      const now = Date.now()
      if (!verifySession(session)) {
        logout('Phiên đăng nhập đã hết hạn do không hoạt động.')
        return
      }
      if (session.expiresAt - now > WARNING_MS) warningShown = false
      const next = refreshSession(session)
      if (next) {
        setSession(next)
        saveSession(next)
      }
    }

    const timer = window.setInterval(() => {
      const now = Date.now()
      if (session.user.username && readDisabledAccounts().includes(session.user.username)) {
        logout('Tài khoản của bạn đã bị khóa bởi quản trị viên.')
        return
      }
      if (!verifySession(session)) {
        logout('Phiên đăng nhập đã hết hạn do không hoạt động.')
        return
      }
      if (!warningShown && session.expiresAt - now <= WARNING_MS) {
        warningShown = true
        window.dispatchEvent(new CustomEvent('brainlab-session-warning'))
      }
      if (session.lastActivityAt + IDLE_MS <= now) {
        logout('Bạn đã đăng xuất do không hoạt động trong 30 phút.')
      }
    }, 1000)

    activityEvents.forEach((event) => window.addEventListener(event, onActivity, { passive: true }))
    return () => {
      window.clearInterval(timer)
      activityEvents.forEach((event) => window.removeEventListener(event, onActivity))
    }
  }, [session?.expiresAt])

  const value = useMemo<AuthContextValue>(() => ({
    user: verifySession(session) ? session.user : null,
    session: verifySession(session) ? session : null,
    sessionExpiresAt: session?.expiresAt ?? null,
    login: async (identifier, password) => {
      const result = await loginService(identifier, password)
      if (result.ok && result.session) {
        setSession(result.session)
        saveSession(result.session)
        setLogoutReason('')
      }
      return result
    },
    loginDemo: () => {
      const demoSession = createDemoSession()
      setSession(demoSession)
      saveSession(demoSession)
      clearLoginAttempts()
      setLogoutReason('')
      return true
    },
    logout,
    logoutReason,
    refreshSession: refresh,
  }), [session, logoutReason])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

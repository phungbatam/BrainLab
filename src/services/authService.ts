import { managedAccounts, type AccountRole } from '../data/accounts'
import { verifyPassword } from '../utils/crypto'
import { readManagedAccounts, readRemovedAccounts, readDisabledAccounts } from './adminService'

export interface AuthUser {
  name: string
  email: string
  username: string
  role: AccountRole
  demo?: boolean
}

export interface AuthSession {
  user: AuthUser
  expiresAt: number
  issuedAt: number
  lastActivityAt: number
}

export interface LoginResult {
  ok: boolean
  error?: string
  session?: AuthSession
  waitSeconds?: number
}

const SESSION_KEY = 'brainlab-auth-session'
const ATTEMPT_KEY = 'brainlab-auth-attempts'
const SESSION_TTL_MS = 30 * 60 * 1000
const LOCK_SECONDS = 45

interface AttemptState {
  failed: number
  lockedUntil: number
}

function readAttempts(): AttemptState {
  try {
    return JSON.parse(localStorage.getItem(ATTEMPT_KEY) ?? '{"failed":0,"lockedUntil":0}')
  } catch {
    return { failed: 0, lockedUntil: 0 }
  }
}

function saveAttempts(state: AttemptState): void {
  localStorage.setItem(ATTEMPT_KEY, JSON.stringify(state))
}

export function getWaitSeconds(): number {
  const state = readAttempts()
  return state.lockedUntil > Date.now()
    ? Math.ceil((state.lockedUntil - Date.now()) / 1000)
    : 0
}

export function clearLoginAttempts(): void {
  localStorage.removeItem(ATTEMPT_KEY)
}

export function createDemoSession(): AuthSession {
  const account = managedAccounts.find((item) => item.role === 'Demo')
  if (!account) throw new Error('Tài khoản Demo chưa được cấu hình')
  const now = Date.now()
  return {
    user: {
      name: account.displayName,
      email: account.email,
      username: account.username,
      role: account.role,
      demo: true,
    },
    issuedAt: now,
    lastActivityAt: now,
    expiresAt: now + SESSION_TTL_MS,
  }
}

export async function login(identifier: string, password: string): Promise<LoginResult> {
  const wait = getWaitSeconds()
  if (wait > 0) return { ok: false, error: `Form đăng nhập đang khóa. Vui lòng thử lại sau ${wait} giây.`, waitSeconds: wait }
  const cleanIdentifier = identifier.trim().toLowerCase()
  if (!cleanIdentifier) return { ok: false, error: 'Vui lòng nhập tên đăng nhập hoặc email.' }
  if (!password) return { ok: false, error: 'Vui lòng nhập mật khẩu.' }

  const removed = readRemovedAccounts()
  const accounts = [...readManagedAccounts(), ...managedAccounts].filter(
    (account) => !removed.includes(account.username),
  )
  const account = accounts.find((item) =>
    item.username.toLowerCase() === cleanIdentifier ||
    item.email.toLowerCase() === cleanIdentifier,
  )
  if (account && readDisabledAccounts().includes(account.username)) {
    return { ok: false, error: 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.' }
  }
  const valid = account ? await verifyPassword(password, account.salt, account.passwordHash) : false
  if (!account || !valid) {
    const state = readAttempts()
    const failed = state.failed + 1
    const lockedUntil = failed >= 5 ? Date.now() + LOCK_SECONDS * 1000 : 0
    saveAttempts({ failed, lockedUntil })
    if (lockedUntil) {
      return { ok: false, error: `Đăng nhập sai quá 5 lần. Form tạm khóa ${LOCK_SECONDS} giây.`, waitSeconds: LOCK_SECONDS }
    }
    return { ok: false, error: `Tên đăng nhập hoặc mật khẩu không chính xác. Còn ${5 - failed} lần thử.` }
  }

  clearLoginAttempts()
  const now = Date.now()
  return {
    ok: true,
    session: {
      user: {
        name: account.displayName,
        email: account.email,
        username: account.username,
        role: account.role,
        demo: account.role === 'Demo',
      },
      issuedAt: now,
      lastActivityAt: now,
      expiresAt: now + SESSION_TTL_MS,
    },
  }
}

export function readSession(): AuthSession | null {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as AuthSession | null
    if (!session?.user || !session.expiresAt || session.expiresAt <= Date.now()) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    return session
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export function saveSession(session: AuthSession | null): void {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(SESSION_KEY)
}

export function refreshSession(session: AuthSession): AuthSession | null {
  if (session.expiresAt <= Date.now()) return null
  const now = Date.now()
  return { ...session, lastActivityAt: now, expiresAt: now + SESSION_TTL_MS }
}

export function verifySession(session: AuthSession | null): session is AuthSession {
  return Boolean(session?.user && session.expiresAt > Date.now())
}

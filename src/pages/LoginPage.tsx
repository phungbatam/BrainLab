import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Eye,
  EyeOff,
  Flame,
  Gamepad2,
  GraduationCap,
  Home,
  LockKeyhole,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  Target,
  Trophy,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { courses, type Course } from '../data/courses'
import type { RubikHistoryEntry } from '../games/rubik-memory/logic/types'
import { getWaitSeconds } from '../services/authService'

function navigateTo(view: 'home' | 'academy' | 'analytics' | 'blog' | 'settings' | 'games') {
  window.history.replaceState(null, '', `#${view}`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

interface AcademyProgress {
  enrolled: boolean
  completed: string[]
}

function readJson<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T ?? fallback
  } catch {
    return fallback
  }
}

function getLessonCount(course: Course): number {
  return course.modules.reduce((sum, module) => sum + module.lessons.length, 0)
}

function dateKey(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function LoginPage() {
  const { user, login, loginDemo, logout, logoutReason, sessionExpiresAt } = useAuth()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)
  const [waitSeconds, setWaitSeconds] = useState(() => getWaitSeconds())
  const [sessionWarning, setSessionWarning] = useState(false)

  useEffect(() => {
    const showWarning = () => setSessionWarning(true)
    window.addEventListener('brainlab-session-warning', showWarning)
    return () => window.removeEventListener('brainlab-session-warning', showWarning)
  }, [])

  useEffect(() => {
    if (waitSeconds <= 0) return
    const timer = window.setInterval(() => {
      const next = getWaitSeconds()
      setWaitSeconds(next)
      if (next <= 0) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [waitSeconds > 0])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (getWaitSeconds() > 0) {
      setWaitSeconds(getWaitSeconds())
      setError(`Form đăng nhập đang khóa. Vui lòng thử lại sau ${getWaitSeconds()} giây.`)
      return
    }
    setError('')
    setLoggingIn(true)
    const result = await login(identifier, password)
    if (!result.ok) {
      setError(result.error ?? 'Không thể đăng nhập.')
      if (result.waitSeconds) setWaitSeconds(getWaitSeconds() || result.waitSeconds)
      setLoggingIn(false)
    } else {
      setWaitSeconds(0)
    }
  }

  if (user) {
    const initials = user.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    const academyProgress = readJson<Record<string, AcademyProgress>>(`brainlab-course-progress:${user.email}`, {})
    const rubikHistory = readJson<RubikHistoryEntry[]>('rubik-memory-history-v1', [])
    const bestPercent = rubikHistory.length ? Math.max(...rubikHistory.map((entry) => entry.percent)) : 0
    const enrolledCourses = courses.filter((course) => academyProgress[course.id]?.enrolled)
    const completedLessons = courses.reduce((sum, course) => sum + (academyProgress[course.id]?.completed.length ?? 0), 0)
    const totalLessons = courses.reduce((sum, course) => sum + getLessonCount(course), 0)
    const averageCourseProgress = enrolledCourses.length
      ? Math.round(enrolledCourses.reduce((sum, course) => {
          const done = academyProgress[course.id]?.completed.length ?? 0
          return sum + (getLessonCount(course) ? (done / getLessonCount(course)) * 100 : 0)
        }, 0) / enrolledCourses.length)
      : 0
    const uniqueDays = new Set(rubikHistory.map((entry) => dateKey(entry.playedAt)))
    let streak = 0
    for (let offset = 0; offset < 365; offset++) {
      const date = new Date()
      date.setDate(date.getDate() - offset)
      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
      if (uniqueDays.has(key)) streak++
      else if (offset > 0) break
    }
    const formatDate = (timestamp: number) => new Intl.DateTimeFormat('vi-VN', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(timestamp)
    return (
      <div className="mx-auto max-w-[1320px] space-y-5">
        {(sessionWarning || logoutReason) && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-400/15 bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-300">
            <span>{logoutReason || 'Phiên đăng nhập sắp hết hạn. Thao tác để tiếp tục.'}</span>
            {sessionWarning && <button type="button" onClick={() => setSessionWarning(false)} className="rounded-lg border border-amber-400/20 px-2 py-1">Tiếp tục phiên</button>}
          </div>
        )}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[#111827]/70">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/70 via-slate-950/55 to-cyan-950/30" />
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-indigo-400/[0.12] blur-3xl" />
          <div className="relative p-6 md:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-lg font-bold text-white shadow-lg shadow-indigo-500/15">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-500/[0.07] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Phiên đang hoạt động · Đã lưu
                </div>
                <h1 className="mt-2 truncate text-2xl font-bold text-white">{user.name}</h1>
                <p className="mt-1 text-sm text-slate-300/75">{user.email} · {user.role}</p>
              </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => navigateTo('home')} className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.06] px-3 text-xs font-semibold text-slate-100 hover:bg-white/[0.10]"><Home size={15} /> Trang chủ</button>
                <button type="button" onClick={() => navigateTo('academy')} className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-500 px-3 text-xs font-semibold text-white shadow-lg shadow-indigo-500/15 hover:bg-indigo-400"><GraduationCap size={15} /> Vào Academy</button>
                <button type="button" onClick={() => logout()} className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-300/15 bg-rose-500/[0.08] px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/[0.14]"><LogOut size={15} /> Đăng xuất</button>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Lượt luyện Rubik', value: `${rubikHistory.length}`, hint: 'đã hoàn thành', icon: Gamepad2, tone: 'text-indigo-300' },
            { label: 'Best accuracy', value: rubikHistory.length ? `${bestPercent}%` : '-', hint: 'độ chính xác cao nhất', icon: Trophy, tone: 'text-emerald-300' },
            { label: 'Khóa học theo dõi', value: `${enrolledCourses.length}`, hint: `${completedLessons}/${totalLessons} bài đã hoàn thành`, icon: GraduationCap, tone: 'text-cyan-300' },
            { label: 'Chuỗi luyện tập', value: `${streak} ngày`, hint: `Tiến độ TB ${averageCourseProgress}%`, icon: Flame, tone: 'text-amber-300' },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{stat.label}</div>
                    <div className={`mt-1 text-2xl font-bold ${stat.tone}`}>{stat.value}</div>
                    <div className="mt-1 text-[11px] text-slate-600">{stat.hint}</div>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-slate-400"><Icon size={17} /></div>
                </div>
              </div>
            )
          })}
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.75fr)]">
          <div className="space-y-5">
            <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-200">Tiến độ Academy</h2>
                  <p className="mt-1 text-xs text-slate-500">Các khóa học đang được theo dõi</p>
                </div>
                <button type="button" onClick={() => navigateTo('academy')} className="text-xs font-medium text-indigo-300 hover:text-indigo-200">Mở Academy →</button>
              </div>

              {enrolledCourses.length ? (
                <div className="mt-4 space-y-3">
                  {enrolledCourses.slice(0, 5).map((course) => {
                    const done = academyProgress[course.id]?.completed.length ?? 0
                    const total = getLessonCount(course)
                    const percent = total ? Math.round((done / total) * 100) : 0
                    return (
                      <div key={course.id} className="rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-300">{course.topic}</div>
                            <div className="mt-1 truncate text-sm font-semibold text-slate-300">{course.title}</div>
                          </div>
                          <button type="button" onClick={() => navigateTo('academy')} className="shrink-0 rounded-lg border border-indigo-400/15 bg-indigo-500/[0.08] px-2.5 py-1.5 text-[11px] font-semibold text-indigo-200 hover:bg-indigo-500/[0.14]">
                            Tiếp tục
                          </button>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                            <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${percent}%` }} />
                          </div>
                          <span className="w-9 text-right text-[11px] font-semibold text-slate-400">{percent}%</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-white/[0.08] px-5 py-7 text-center">
                  <GraduationCap size={22} className="mx-auto text-slate-600" />
                  <p className="mt-2 text-sm text-slate-500">Bạn chưa đăng ký khóa học nào.</p>
                  <button type="button" onClick={() => navigateTo('academy')} className="mt-3 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-400">
                    Khám phá Academy
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-200">Luyện tập Rubik gần đây</h2>
                  <p className="mt-1 text-xs text-slate-500">5 lượt gần nhất được lưu trên thiết bị</p>
                </div>
                <button type="button" onClick={() => navigateTo('analytics')} className="text-xs font-medium text-indigo-300 hover:text-indigo-200">Xem tất cả →</button>
              </div>
              {rubikHistory.length ? (
                <div className="mt-4 divide-y divide-white/[0.05]">
                  {rubikHistory.slice(0, 5).map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <div className="text-xs font-semibold text-slate-300">Lưới {entry.size}x{entry.size} · Luồng {entry.mode === 'flow-a' ? 'A' : 'B'}</div>
                        <div className="mt-1 text-[11px] text-slate-600">{formatDate(entry.playedAt)}</div>
                      </div>
                      <div className={`text-sm font-bold ${entry.percent >= 80 ? 'text-emerald-400' : entry.percent >= 50 ? 'text-amber-300' : 'text-rose-400'}`}>{entry.percent}%</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-white/[0.08] px-5 py-7 text-center">
                  <Target size={22} className="mx-auto text-slate-600" />
                  <p className="mt-2 text-sm text-slate-500">Chưa có lượt luyện Rubik nào.</p>
                  <button type="button" onClick={() => navigateTo('games')} className="mt-3 rounded-lg border border-indigo-400/20 bg-indigo-500/[0.10] px-3 py-2 text-xs font-semibold text-indigo-200">
                    Chơi Rubik ngay
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
              <h2 className="text-sm font-semibold text-slate-200">Thông tin phiên</h2>
              <div className="mt-4 space-y-3">
                {[
                  ['Tên đăng nhập', user.username],
                  ['Vai trò', user.role],
                  ['Lưu trữ', 'localStorage · Đã lưu'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-3 border-b border-white/[0.05] pb-3 last:border-0 last:pb-0">
                    <span className="text-xs text-slate-500">{label}</span>
                    <span className="text-xs font-semibold text-slate-300">{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-indigo-400/10 bg-indigo-500/[0.05] p-3 text-xs leading-5 text-slate-500">
                Tài khoản do quản trị viên cấp. Hệ thống không mở đăng ký công khai.
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
              <h2 className="text-sm font-semibold text-slate-200">Lối tắt nhanh</h2>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
                {[
                  { label: 'Chơi Rubik ngay', icon: Gamepad2, view: 'games' as const },
                  { label: 'Lịch sử & Thống kê', icon: BarChart3, view: 'analytics' as const },
                  { label: 'Blog / Mẹo học', icon: BookOpen, view: 'blog' as const },
                  { label: 'Cài đặt giao diện', icon: Settings, view: 'settings' as const },
                ].map((shortcut) => {
                  const Icon = shortcut.icon
                  return (
                    <button key={shortcut.label} type="button" onClick={() => navigateTo(shortcut.view)} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.018] px-3 py-2.5 text-xs font-medium text-slate-300 hover:border-indigo-400/20 hover:bg-indigo-500/[0.06]">
                      <Icon size={15} className="text-indigo-300" /> {shortcut.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      {logoutReason && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-400/15 bg-amber-500/[0.06] px-4 py-3 text-xs text-amber-300">
          <AlertCircle size={15} className="mt-px shrink-0" /> {logoutReason}
        </div>
      )}
      <section className="grid overflow-hidden rounded-3xl border border-white/[0.07] bg-[#111827]/70 md:grid-cols-[.88fr_1.12fr]">
        <div className="relative hidden overflow-hidden border-r border-white/[0.06] bg-gradient-to-br from-indigo-950/70 via-slate-950/85 to-cyan-950/40 p-8 md:block">
          <div className="pointer-events-none absolute -left-20 bottom-[-100px] h-64 w-64 rounded-full bg-cyan-400/[0.08] blur-3xl" />
          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/[0.12] text-indigo-200">
              <ShieldCheck size={21} />
            </div>
            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white">BrainLab Account</h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Tài khoản học tập do quản trị viên cấp. Hệ thống không mở đăng ký công khai.
            </p>
            <div className="mt-8 space-y-3">
              {[
                'Phiên đăng nhập được lưu trên thiết bị',
                'Tiến độ khóa học đồng bộ theo tài khoản',
                'Liên hệ quản trị viên để cấp hoặc đặt lại tài khoản',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-xs text-slate-300">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-300">
                    <ShieldCheck size={11} />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="mb-6">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-300">Tài khoản</div>
            <h2 className="mt-2 text-2xl font-bold text-slate-100">Đăng nhập BrainLab</h2>
            <p className="mt-1 text-sm text-slate-500">Nhập tên đăng nhập hoặc email do quản trị viên cung cấp.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-xs font-medium text-slate-400">
              Tên đăng nhập hoặc Email
              <div className="mt-1.5 flex h-12 items-center rounded-xl border border-white/[0.08] bg-[#090D16]/60 px-3 focus-within:border-indigo-400/40 focus-within:ring-2 focus-within:ring-indigo-500/10">
                <LockKeyhole size={16} className="mr-2.5 shrink-0 text-slate-500" />
                <input
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="Ví dụ: demo hoặc demo@brainlab.vn"
                  autoComplete="username"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
                />
              </div>
            </label>

            <label className="block text-xs font-medium text-slate-400">
              Mật khẩu
              <div className="mt-1.5 flex h-12 items-center rounded-xl border border-white/[0.08] bg-[#090D16]/60 px-3 focus-within:border-indigo-400/40 focus-within:ring-2 focus-within:ring-indigo-500/10">
                <LockKeyhole size={16} className="mr-2.5 shrink-0 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Nhập mật khẩu"
                  autoComplete="current-password"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="ml-2 rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.05] hover:text-slate-300" aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/15 bg-rose-500/[0.06] px-3 py-2.5 text-xs text-rose-300">
                <AlertCircle size={15} className="mt-px shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {waitSeconds > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-400/15 bg-amber-500/[0.06] px-3 py-2.5 text-xs text-amber-300">
                <AlertCircle size={15} /> Thử lại sau <strong>{waitSeconds}</strong> giây
              </div>
            )}
            <button type="submit" disabled={loggingIn || waitSeconds > 0} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 text-sm font-semibold text-white shadow-lg shadow-indigo-500/15 hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-70">
              <LogIn size={17} /> {waitSeconds > 0 ? `Khóa ${waitSeconds}s` : 'Đăng nhập'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.07]" />
            <span className="text-[10px] uppercase tracking-[0.12em] text-slate-600">Hoặc</span>
            <div className="h-px flex-1 bg-white/[0.07]" />
          </div>

          <button
            type="button"
            onClick={() => {
              setError('')
              loginDemo()
            }}
            className="h-11 w-full rounded-xl border border-cyan-400/15 bg-cyan-500/[0.07] text-sm font-semibold text-cyan-200 hover:bg-cyan-500/[0.12]"
          >
            Đăng nhập nhanh tài khoản Demo
          </button>

          <p className="mt-4 text-center text-[11px] leading-5 text-slate-600">
            Không có lựa chọn đăng ký công khai. Liên hệ quản trị viên nếu cần cấp lại tài khoản.
          </p>
        </div>
      </section>
    </div>
  )
}

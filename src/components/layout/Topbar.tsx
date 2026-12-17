import { useEffect, useState } from 'react'
import { ArrowLeft, Bell, Menu, Moon, Sun, UserCircle2 } from 'lucide-react'
import { formatTime } from '../../games/rubik-memory/logic/cube'
import { useAuth } from '../../context/AuthContext'
import { readAnnouncements } from '../../services/adminService'

interface Props {
  breadcrumbs: string[]
  onMenu: () => void
  onBackToGames: () => void
  inGame: boolean
  sessionSeconds: number
  lastPercent: number | null
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  onOpenAuth: () => void
  onOpenNotifications: () => void
}

export function Topbar({ breadcrumbs, onMenu, onBackToGames, inGame, sessionSeconds, lastPercent, theme, onToggleTheme, onOpenAuth, onOpenNotifications }: Props) {
  const { user } = useAuth()
  const initials = user?.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  const [notificationVersion, setNotificationVersion] = useState(0)
  useEffect(() => {
    const refresh = () => setNotificationVersion((value) => value + 1)
    window.addEventListener('storage', refresh)
    window.addEventListener('brainlab-notifications-read', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('brainlab-notifications-read', refresh)
    }
  }, [])
  const announcements = readAnnouncements()
  const readIds = (() => {
    try {
      return JSON.parse(localStorage.getItem('brainlab-read-notifications') ?? '[]') as string[]
    } catch {
      return []
    }
  })()
  const unreadCount = announcements.filter((item) =>
    !readIds.includes(item.id) &&
    (
      item.audience === 'Tất cả' ||
      (item.audience === 'Học viên' && user?.role !== 'Quản trị viên') ||
      (item.audience === 'Quản trị viên' && user?.role === 'Quản trị viên')
    ),
  ).length
  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[0.06] bg-[#090D16]/90 px-4 backdrop-blur-xl lg:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onMenu} className="mr-1 rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] lg:hidden" aria-label="Mở menu">
          <Menu size={20} />
        </button>
        {inGame && (
          <button type="button" onClick={onBackToGames} className="mr-1 hidden items-center gap-2 rounded-lg border border-white/[0.08] px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] sm:flex">
            <ArrowLeft size={15} />
            Về Kho trò chơi
          </button>
        )}
        <div className="hidden min-w-0 items-center gap-2 text-sm md:flex">
          {breadcrumbs.map((crumb, index) => (
            <span key={`${crumb}-${index}`} className="flex items-center gap-2">
              {index > 0 && <span className="text-slate-700">/</span>}
              <span className={index === breadcrumbs.length - 1 ? 'truncate font-medium text-slate-200' : 'text-slate-500'}>{crumb}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-1.5 sm:flex">
          <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">Phiên</span>
          <span className="font-mono text-xs font-semibold text-slate-200">{formatTime(sessionSeconds)}</span>
        </div>
        <div className="hidden items-center gap-2 rounded-lg border border-indigo-400/10 bg-indigo-500/[0.07] px-3 py-1.5 md:flex">
          <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-indigo-300/70">Kết quả</span>
          <span className="text-xs font-semibold text-indigo-200">{lastPercent === null ? 'Chưa có' : `${lastPercent}%`}</span>
        </div>
        <button type="button" onClick={onOpenNotifications} className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.07] text-slate-400 hover:bg-white/[0.05] hover:text-slate-200" aria-label="Thông báo">
          <Bell size={16} />
          {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-500 px-1 text-[9px] font-bold text-white">{unreadCount}</span>}
        </button>
        <button type="button" onClick={onOpenAuth} className="flex h-9 items-center gap-2 rounded-lg border border-white/[0.07] px-2 text-slate-400 hover:bg-white/[0.05] hover:text-slate-200" aria-label="Tài khoản">
          {user ? (
            <>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-indigo-500 to-cyan-400 text-[9px] font-bold text-white">{initials}</span>
              <span className="hidden max-w-[120px] truncate text-xs sm:block">{user.name}</span>
            </>
          ) : (
            <><UserCircle2 size={16} /><span className="hidden text-xs sm:block">Đăng nhập</span></>
          )}
        </button>
        <button type="button" onClick={onToggleTheme} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.07] text-slate-400 hover:bg-white/[0.05] hover:text-slate-200" aria-label="Chuyển chế độ giao diện">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  )
}

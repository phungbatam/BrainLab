import { BarChart3, BookOpen, ChevronLeft, ChevronRight, Gamepad2, GraduationCap, Home, Info, LogIn, Settings, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export type NavigationView = 'home' | 'games' | 'analytics' | 'academy' | 'blog' | 'about' | 'auth' | 'settings' | 'admin' | 'notifications'

interface Props {
  activeView: NavigationView
  collapsed: boolean
  mobileOpen: boolean
  onNavigate: (view: NavigationView) => void
  onToggleCollapsed: () => void
  onCloseMobile: () => void
}

const items = [
  { id: 'home' as const, label: 'Trang chủ', icon: Home },
  { id: 'games' as const, label: 'Kho trò chơi', icon: Gamepad2 },
  { id: 'analytics' as const, label: 'Lịch sử & Thống kê', icon: BarChart3 },
  { id: 'academy' as const, label: 'Academy', icon: GraduationCap },
  { id: 'blog' as const, label: 'Blog / Mẹo học', icon: BookOpen },
  { id: 'about' as const, label: 'Giới thiệu', icon: Info },
  { id: 'settings' as const, label: 'Cài đặt', icon: Settings },
]

export function Sidebar({ activeView, collapsed, mobileOpen, onNavigate, onToggleCollapsed, onCloseMobile }: Props) {
  const { user } = useAuth()
  const initials = user?.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  const content = (
    <div className="flex h-full flex-col">
      <div className={`flex h-[72px] items-center border-b border-white/[0.06] px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <button type="button" onClick={() => onNavigate('home')} className="flex items-center gap-3 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/20">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-100">BrainLab</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Training Hub</div>
            </div>
          </button>
        )}
        {collapsed && (
          <button type="button" onClick={() => onNavigate('home')} className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white">
            <Sparkles size={20} />
          </button>
        )}
        <button type="button" onClick={onCloseMobile} className="ml-2 rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] lg:hidden" aria-label="Đóng menu">
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {[...items, ...(user?.role === 'Quản trị viên' ? [{ id: 'admin' as const, label: 'Quản trị hệ thống', icon: ShieldCheck }] : [])].map((item) => {
          const Icon = item.icon
          const active = activeView === item.id
          return (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              onClick={() => onNavigate(item.id)}
              className={`group flex w-full items-center rounded-xl text-sm transition ${
                collapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3 py-2.5'
              } ${active ? 'bg-indigo-500/12 text-indigo-200 ring-1 ring-inset ring-indigo-400/15' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'}`}
            >
              <Icon size={18} className={active ? 'text-indigo-300' : 'text-slate-500 group-hover:text-slate-300'} />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        <button
          type="button"
          onClick={() => onNavigate('auth')}
          className={`mb-1 flex w-full items-center rounded-xl text-sm transition ${collapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2.5'} ${activeView === 'auth' ? 'bg-indigo-500/12 text-indigo-200' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'}`}
        >
          {user ? (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 text-[10px] font-bold text-white">{initials}</span>
          ) : (
            <LogIn size={18} className="text-slate-500" />
          )}
          {!collapsed && (
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate font-medium">{user?.name ?? 'Đăng nhập'}</span>
              {user && <span className="block truncate text-[10px] text-slate-500">{user.email}</span>}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onToggleCollapsed}
          className={`hidden w-full items-center rounded-xl px-3 py-2.5 text-sm text-slate-500 hover:bg-white/[0.04] hover:text-slate-300 lg:flex ${collapsed ? 'justify-center' : 'gap-3'}`}
        >
          {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /><span>Thu gọn</span></>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-white/[0.06] bg-[#0B0F19] transition-[width] lg:block ${collapsed ? 'w-[76px]' : 'w-[240px]'}`}>
        {content}
      </aside>
      {mobileOpen && (
        <>
          <button type="button" aria-label="Đóng overlay" className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onCloseMobile} />
          <aside className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-white/[0.08] bg-[#0B0F19] shadow-2xl lg:hidden">
            {content}
          </aside>
        </>
      )}
    </>
  )
}

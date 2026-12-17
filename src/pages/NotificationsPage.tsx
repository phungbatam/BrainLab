import { useMemo, useState } from 'react'
import { Bell, Check, Megaphone, ShieldAlert, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { readAnnouncements } from '../services/adminService'

export function NotificationsPage() {
  const { user } = useAuth()
  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('brainlab-read-notifications') ?? '[]') as string[]
    } catch {
      return []
    }
  })
  const announcements = useMemo(() => readAnnouncements().filter((item) =>
    item.audience === 'Tất cả' ||
    (item.audience === 'Học viên' && user?.role !== 'Quản trị viên') ||
    (item.audience === 'Quản trị viên' && user?.role === 'Quản trị viên'),
  ), [user?.role])

  const markAllRead = () => {
    const ids = announcements.map((item) => item.id)
    const next = [...new Set([...readIds, ...ids])]
    localStorage.setItem('brainlab-read-notifications', JSON.stringify(next))
    setReadIds(next)
    window.dispatchEvent(new CustomEvent('brainlab-notifications-read'))
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Thông báo</h1>
          <p className="mt-1 text-sm text-slate-500">Tin tức và cập nhật do quản trị viên phát hành.</p>
        </div>
        {announcements.length > 0 && (
          <button type="button" onClick={markAllRead} className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs text-slate-400 hover:bg-white/[0.04]">
            <Check size={14} /> Đánh dấu đã đọc
          </button>
        )}
      </div>

      {announcements.length ? (
        <div className="space-y-3">
          {announcements.map((item) => {
            const unread = !readIds.includes(item.id)
            const Icon = item.level === 'warning' ? ShieldAlert : item.level === 'success' ? Sparkles : Megaphone
            return (
              <article key={item.id} className={`relative overflow-hidden rounded-2xl border p-5 ${unread ? 'border-indigo-400/20 bg-indigo-500/[0.05]' : 'border-white/[0.07] bg-[#111827]/70'}`}>
                {unread && <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-indigo-400" />}
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-indigo-300"><Icon size={18} /></div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-200">{item.title}</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{item.message}</p>
                    <div className="mt-2 text-[10px] text-slate-600">
                      {new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(item.createdAt)} · {item.audience}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/[0.08] p-12 text-center">
          <Bell size={24} className="mx-auto text-slate-600" />
          <p className="mt-3 text-sm text-slate-500">Chưa có thông báo mới.</p>
        </div>
      )}
    </div>
  )
}

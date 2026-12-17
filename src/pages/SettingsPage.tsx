import { useState } from 'react'
import { AlertCircle, LockKeyhole, LogIn, Moon, RotateCcw, Sun, Volume2, VolumeX, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

interface Props {
  theme: 'dark' | 'light'
  soundEnabled: boolean
  onThemeChange: (theme: 'dark' | 'light') => void
  onSoundChange: (enabled: boolean) => void
  onResetData: () => void
}

export function SettingsPage({ theme, soundEnabled, onThemeChange, onSoundChange, onResetData }: Props) {
  const { user, login } = useAuth()
  const [resetOpen, setResetOpen] = useState(false)
  const [resetPassword, setResetPassword] = useState('')
  const [resetError, setResetError] = useState('')

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Cài đặt</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tùy chỉnh trải nghiệm và dữ liệu lưu trữ.
          </p>
        </div>
        <section className="rounded-2xl border border-amber-400/10 bg-gradient-to-br from-amber-500/[0.06] via-[#111827]/70 to-[#111827]/70 p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/15 bg-amber-500/[0.08] text-amber-300">
            <LockKeyhole size={20} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-200">Cần đăng nhập để thay đổi cài đặt</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Giao diện, âm thanh và dữ liệu cài đặt chỉ được truy cập bởi tài khoản do quản trị viên cấp.
          </p>
          <button
            type="button"
            onClick={() => {
              window.history.replaceState(null, '', '#auth')
              window.dispatchEvent(new HashChangeEvent('hashchange'))
            }}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-500 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/15 hover:bg-indigo-400"
          >
            <LogIn size={16} /> Đi tới Đăng nhập
          </button>
        </section>
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Cài đặt</h1>
        <p className="mt-1 text-sm text-slate-500">Tùy chỉnh trải nghiệm và dữ liệu lưu trữ.</p>
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
        <h2 className="text-sm font-semibold text-slate-200">Giao diện</h2>
        <p className="mt-1 text-xs text-slate-500">Chọn giao diện hiển thị của ứng dụng.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {(['dark', 'light'] as const).map((item) => {
            const Icon = item === 'dark' ? Moon : Sun
            const active = theme === item
            return (
              <button
                key={item}
                type="button"
                onClick={() => onThemeChange(item)}
                className={`flex items-center gap-3 rounded-xl border p-4 text-sm font-medium transition ${active ? 'border-indigo-400/30 bg-indigo-500/[0.10] text-indigo-200' : 'border-white/[0.07] text-slate-400 hover:bg-white/[0.04]'}`}
              >
                <Icon size={18} />
                {item === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] text-slate-400">
              {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Hiệu ứng âm thanh</h2>
              <p className="mt-1 text-xs text-slate-500">Bật/tắt âm thanh tương tác của ứng dụng.</p>
            </div>
          </div>
          <button type="button" onClick={() => onSoundChange(!soundEnabled)} className={`relative h-6 w-11 rounded-full transition ${soundEnabled ? 'bg-indigo-500' : 'bg-slate-700'}`}>
            <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${soundEnabled ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-rose-400/10 bg-rose-500/[0.035] p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/10 text-rose-300"><RotateCcw size={17} /></div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Đặt lại dữ liệu</h2>
              <p className="mt-1 text-xs text-slate-500">Xóa lịch sử chơi và thiết lập lưu trữ trên trình duyệt.</p>
            </div>
          </div>
          <button type="button" onClick={() => { setResetOpen(true); setResetError(''); setResetPassword('') }} className="rounded-lg border border-rose-400/20 bg-rose-500/[0.08] px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/[0.14]">
            Đặt lại
          </button>
        </div>
      </section>

      {resetOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/[0.09] bg-[#111827] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-100">Xác nhận đặt lại toàn bộ dữ liệu</h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">Nhập lại mật khẩu tài khoản để thực hiện thao tác nhạy cảm.</p>
              </div>
              <button type="button" onClick={() => setResetOpen(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.05]"><X size={16} /></button>
            </div>
            <input
              type="password"
              value={resetPassword}
              onChange={(event) => setResetPassword(event.target.value)}
              placeholder="Mật khẩu hiện tại"
              autoComplete="current-password"
              className="mt-4 h-11 w-full rounded-xl border border-white/[0.08] bg-[#090D16]/60 px-3 text-sm text-slate-200 outline-none focus:border-indigo-400/40"
            />
            {resetError && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-400/15 bg-rose-500/[0.06] px-3 py-2 text-xs text-rose-300">
                <AlertCircle size={14} className="mt-px shrink-0" /> {resetError}
              </div>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setResetOpen(false)} className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-slate-400">Hủy</button>
              <button
                type="button"
                onClick={async () => {
                  if (!resetPassword) {
                    setResetError('Vui lòng nhập mật khẩu.')
                    return
                  }
                  const result = await login(user.username, resetPassword)
                  if (!result.ok) {
                    setResetError(result.error ?? 'Xác nhận mật khẩu thất bại.')
                    return
                  }
                  setResetOpen(false)
                  onResetData()
                }}
                className="rounded-lg border border-rose-400/20 bg-rose-500/[0.10] px-3 py-2 text-xs font-semibold text-rose-300"
              >
                Xác nhận đặt lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

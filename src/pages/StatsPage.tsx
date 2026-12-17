import { Award, Activity, Trash2 } from 'lucide-react'
import type { RubikHistoryEntry } from '../games/rubik-memory/logic/types'
import { useRubikStore } from '../games/rubik-memory/store/useRubikStore'

function readHistory(): RubikHistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem('rubik-memory-history-v1') ?? '[]') as RubikHistoryEntry[]
  } catch {
    return []
  }
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(timestamp)
}

export function StatsPage() {
  const history = readHistory()
  const clearHistory = useRubikStore((state) => state.clearHistory)
  const best = history.length ? Math.max(...history.map((entry) => entry.percent)) : 0
  const recent = history.slice(0, 5)
  const average = recent.length ? Math.round(recent.reduce((sum, entry) => sum + entry.percent, 0) / recent.length) : 0
  const chart = recent.slice().reverse()

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Lịch sử & Thống kê</h1>
          <p className="mt-1 text-sm text-slate-500">Theo dõi tiến bộ luyện tập trên thiết bị này.</p>
        </div>
        {history.length > 0 && (
          <button type="button" onClick={() => { clearHistory(); window.location.reload() }} className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs text-slate-400 hover:bg-white/[0.04] hover:text-rose-300">
            <Trash2 size={14} /> Xóa dữ liệu
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-4">
          <div className="flex items-center justify-between"><span className="text-xs text-slate-500">Điểm cao nhất</span><Award size={16} className="text-emerald-400" /></div>
          <div className="mt-2 text-3xl font-bold text-emerald-300">{history.length ? `${best}%` : '-'}</div>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-4">
          <div className="flex items-center justify-between"><span className="text-xs text-slate-500">TB 5 lượt gần nhất</span><Activity size={16} className="text-indigo-300" /></div>
          <div className="mt-2 text-3xl font-bold text-indigo-300">{recent.length ? `${average}%` : '-'}</div>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-4">
          <div className="flex items-center justify-between"><span className="text-xs text-slate-500">Tổng lượt chơi</span><Activity size={16} className="text-cyan-300" /></div>
          <div className="mt-2 text-3xl font-bold text-slate-100">{history.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.05fr_.95fr]">
        <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
          <h2 className="text-sm font-semibold text-slate-200">Tiến bộ gần nhất</h2>
          {chart.length ? (
            <div className="mt-5 flex h-44 items-end gap-3">
              {chart.map((entry) => (
                <div key={entry.id} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <div className="flex h-[140px] w-full items-end rounded-lg bg-white/[0.025]">
                    <div className="w-full rounded-lg bg-gradient-to-t from-indigo-600 to-cyan-400 transition-all" style={{ height: `${entry.percent}%` }} title={`${entry.percent}%`} />
                  </div>
                  <span className="text-[10px] text-slate-500">{entry.percent}%</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 h-44 rounded-xl border border-dashed border-white/[0.07] flex items-center justify-center text-sm text-slate-600">Chưa có dữ liệu tiến bộ</div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
          <h2 className="text-sm font-semibold text-slate-200">Lịch sử gần đây</h2>
          {history.length ? (
            <div className="mt-3 divide-y divide-white/[0.05]">
              {history.slice(0, 8).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-xs font-medium text-slate-300">Rubik {entry.size}x{entry.size} · Luồng {entry.mode === 'flow-a' ? 'A' : 'B'}</div>
                    <div className="mt-1 text-[11px] text-slate-600">{formatDate(entry.playedAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-bold ${entry.percent >= 80 ? 'text-emerald-400' : entry.percent >= 50 ? 'text-amber-300' : 'text-rose-400'}`}>{entry.percent}%</div>
                    <div className="text-[10px] text-slate-600">{entry.correct}/{entry.wrong} ô</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-white/[0.07] p-8 text-center text-sm text-slate-600">Chưa có lịch sử chơi</div>
          )}
        </section>
      </div>
    </div>
  )
}

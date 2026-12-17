import { ArrowRight, CalendarDays, Gamepad2, Target, Trophy } from 'lucide-react'
import { gameRegistry } from '../games/registry'
import type { RubikHistoryEntry } from '../games/rubik-memory/logic/types'
import { GameCard } from '../components/GameCard'
import { GameIcon } from '../components/GameIcon'

interface Props {
  onOpenGame: (id: string) => void
  onNavigateGames: () => void
  previewed: string | null
  onPreview: (id: string) => void
}

function readHistory(): RubikHistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem('rubik-memory-history-v1') ?? '[]') as RubikHistoryEntry[]
  } catch {
    return []
  }
}

function dateKey(timestamp: number): string {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function HomePage({ onOpenGame, onNavigateGames, previewed, onPreview }: Props) {
  const history = readHistory()
  const today = dateKey(Date.now())
  const todayCount = history.filter((entry) => dateKey(entry.playedAt) === today).length
  const avg = history.length
    ? Math.round(history.reduce((sum, entry) => sum + entry.percent, 0) / history.length)
    : 0
  const uniqueDays = new Set(history.map((entry) => dateKey(entry.playedAt)))
  let streak = 0
  for (let offset = 0; offset < 365; offset++) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
    if (uniqueDays.has(key)) streak++
    else if (offset > 0) break
  }
  const rubik = gameRegistry.find((game) => game.id === 'rubik-memory')!
  const availableCount = gameRegistry.filter((game) => game.status === 'available').length
  const comingCount = gameRegistry.length - availableCount

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[24px] border border-indigo-400/10 bg-gradient-to-br from-[#171E3A] via-[#111827] to-[#0B0F19] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-indigo-500/20 blur-[70px]" />
        <div className="pointer-events-none absolute bottom-[-100px] right-28 h-52 w-52 rounded-full bg-cyan-400/[0.08] blur-[70px]" />
        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-300/10 bg-indigo-400/[0.08] px-3 py-1 text-xs font-medium text-indigo-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,.8)]" />
            Trung tâm luyện trí nhớ
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-[40px] md:leading-tight">
            Cùng não bộ vận động<br />mỗi ngày
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 md:text-base">
            Luyện ghi nhớ không gian, phản xạ và tư duy bằng các mini-game được thiết kế bài bản.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => onOpenGame(rubik.id)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:bg-indigo-400">
              Vào chơi Rubik ngay <ArrowRight size={16} />
            </button>
            <button type="button" onClick={onNavigateGames} className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 text-sm font-semibold text-slate-200 hover:bg-white/[0.07]">
              Xem tất cả trò chơi
            </button>
          </div>
        </div>
        <div className="absolute bottom-5 right-5 hidden gap-3 md:flex">
          <div className="rounded-xl border border-white/[0.07] bg-[#0B0F19]/70 px-4 py-3 backdrop-blur">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Sẵn sàng</div>
            <div className="mt-1 text-xl font-bold text-emerald-300">{availableCount}</div>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[#0B0F19]/70 px-4 py-3 backdrop-blur">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Sắp ra mắt</div>
            <div className="mt-1 text-xl font-bold text-amber-300">{comingCount}</div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Phiên hôm nay', value: todayCount, hint: 'lượt hoàn thành', icon: Gamepad2, tone: 'text-indigo-300' },
          { label: 'Độ chính xác TB', value: history.length ? `${avg}%` : '-', hint: 'toàn bộ lịch sử', icon: Target, tone: 'text-cyan-300' },
          { label: 'Chuỗi luyện tập', value: `${streak} ngày`, hint: 'chuỗi hiện tại', icon: CalendarDays, tone: 'text-amber-300' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">{item.label}</div>
                  <div className={`mt-1 text-2xl font-bold ${item.tone}`}>{item.value}</div>
                  <div className="mt-1 text-[11px] text-slate-600">{item.hint}</div>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-slate-400"><Icon size={18} /></div>
              </div>
            </div>
          )
        })}
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Chơi tiếp</h2>
            <p className="mt-1 text-xs text-slate-500">Trò chơi gần nhất trong thư viện của bạn</p>
          </div>
          <button type="button" onClick={onNavigateGames} className="text-xs font-medium text-indigo-300 hover:text-indigo-200">Xem tất cả →</button>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[rubik, ...gameRegistry.filter((game) => game.id !== rubik.id).slice(0, 2)].map((game) => (
            <GameCard
              key={game.id}
              game={game}
              compact
              previewed={previewed === game.id}
              onPlay={() => onOpenGame(game.id)}
              onPreview={() => onPreview(game.id)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

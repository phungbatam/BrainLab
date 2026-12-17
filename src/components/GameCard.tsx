import { ArrowRight, Clock3 } from 'lucide-react'
import type { GameDefinition } from '../hub/types'
import { GameIcon } from './GameIcon'

const glowClasses: Record<NonNullable<GameDefinition['accent']>, string> = {
  indigo: 'hover:border-indigo-400/35 hover:shadow-indigo-500/10',
  sky: 'hover:border-sky-400/35 hover:shadow-sky-500/10',
  amber: 'hover:border-amber-400/35 hover:shadow-amber-500/10',
  emerald: 'hover:border-emerald-400/35 hover:shadow-emerald-500/10',
  rose: 'hover:border-rose-400/35 hover:shadow-rose-500/10',
}

interface Props {
  game: GameDefinition
  previewed: boolean
  onPlay: () => void
  onPreview: () => void
  compact?: boolean
}

export function GameCard({ game, previewed, onPlay, onPreview, compact = false }: Props) {
  const available = game.status === 'available'
  return (
    <article className={`group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]/75 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${glowClasses[game.accent ?? 'indigo']} ${compact ? 'p-4' : 'p-5'}`}>
      <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-indigo-400/[0.04] blur-2xl transition group-hover:bg-indigo-400/[0.08]" />
      <div className="relative flex items-start justify-between gap-3">
        <GameIcon game={game} size={compact ? 'sm' : 'md'} />
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
          available ? 'border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300' : 'border-amber-400/15 bg-amber-400/[0.06] text-amber-300/80'
        }`}>
          {available ? <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> : <Clock3 size={11} />}
          {available ? 'Sẵn sàng' : 'Sắp ra mắt'}
        </span>
      </div>

      <h3 className="mt-5 text-[15px] font-semibold tracking-tight text-slate-100">{game.name}</h3>
      <p className={`mt-1.5 text-sm leading-6 text-slate-400 ${compact ? 'line-clamp-2' : 'min-h-[48px]'}`}>{game.description}</p>

      {previewed && !available && (
        <div className="mt-3 rounded-xl border border-amber-400/10 bg-amber-400/[0.05] px-3 py-2 text-xs leading-5 text-amber-100/70">
          Mô-đun này sẽ được bổ sung trong phiên bản tiếp theo. Logic game có thể đăng ký độc lập qua registry.
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {(game.categories ?? game.tags).slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-md border border-white/[0.06] bg-white/[0.025] px-2 py-1 text-[10px] text-slate-500">{tag}</span>
        ))}
      </div>

      <button
        type="button"
        onClick={available ? onPlay : onPreview}
        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
          available
            ? 'border-indigo-400/20 bg-indigo-500/[0.12] text-indigo-200 hover:border-indigo-300/40 hover:bg-indigo-500/20'
            : 'border-white/[0.07] bg-white/[0.025] text-slate-500 hover:bg-white/[0.05] hover:text-slate-300'
        }`}
      >
        {available ? <>Chơi ngay <ArrowRight size={15} /></> : <>{previewed ? 'Thu gọn mô tả' : 'Đang phát triển'} <Clock3 size={14} /></>}
      </button>
    </article>
  )
}

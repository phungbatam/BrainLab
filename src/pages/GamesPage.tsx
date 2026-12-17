import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { gameRegistry } from '../games/registry'
import { GameCard } from '../components/GameCard'

interface Props {
  onOpenGame: (id: string) => void
}

const filters = ['Tất cả', 'Trí nhớ', 'Không gian', 'Ngôn ngữ', 'STEM', 'Logic']

export function GamesPage({ onOpenGame }: Props) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Tất cả')
  const [previewed, setPreviewed] = useState<string | null>(null)

  const games = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return gameRegistry.filter((game) => {
      const matchesSearch = !normalized ||
        game.name.toLowerCase().includes(normalized) ||
        game.description.toLowerCase().includes(normalized) ||
        game.tags.some((tag) => tag.toLowerCase().includes(normalized))
      const matchesFilter = filter === 'Tất cả' ||
        (game.categories ?? game.tags).includes(filter) ||
        game.tags.includes(filter)
      return matchesSearch && matchesFilter
    })
  }, [query, filter])

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Kho trò chơi</h1>
          <p className="mt-1 text-sm text-slate-500">Khám phá các module luyện trí nhớ và tư duy.</p>
        </div>
        <span className="text-xs text-slate-500">{games.length}/{gameRegistry.length} trò chơi</span>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#111827]/55 p-3 md:flex-row md:items-center">
        <label className="relative min-w-0 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm trò chơi..."
            className="h-10 w-full rounded-xl border border-white/[0.07] bg-[#090D16]/60 pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-400/30"
          />
        </label>
        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition ${filter === item ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20' : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-300'}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {games.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {games.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              previewed={previewed === game.id}
              onPlay={() => onOpenGame(game.id)}
              onPreview={() => setPreviewed((current) => current === game.id ? null : game.id)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/[0.08] p-12 text-center text-sm text-slate-500">
          Không tìm thấy trò chơi phù hợp.
        </div>
      )}
    </div>
  )
}

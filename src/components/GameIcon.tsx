import { Atom, Box, FlaskConical, Languages, Sigma } from 'lucide-react'
import type { GameDefinition } from '../hub/types'

const accentClasses: Record<NonNullable<GameDefinition['accent']>, string> = {
  indigo: 'border-indigo-400/20 bg-gradient-to-br from-indigo-500/25 to-violet-500/10 text-indigo-300',
  sky: 'border-sky-400/20 bg-gradient-to-br from-sky-500/25 to-blue-500/10 text-sky-300',
  amber: 'border-amber-400/20 bg-gradient-to-br from-amber-500/25 to-orange-500/10 text-amber-300',
  emerald: 'border-emerald-400/20 bg-gradient-to-br from-emerald-500/25 to-teal-500/10 text-emerald-300',
  rose: 'border-rose-400/20 bg-gradient-to-br from-rose-500/25 to-pink-500/10 text-rose-300',
}

export function GameIcon({ game, size = 'md' }: { game: GameDefinition; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'h-14 w-14 rounded-2xl' : size === 'sm' ? 'h-9 w-9 rounded-xl' : 'h-12 w-12 rounded-[14px]'
  const iconSize = size === 'lg' ? 26 : size === 'sm' ? 18 : 22
  const Icon =
    game.iconKey === 'languages' ? Languages :
    game.iconKey === 'atom' ? Atom :
    game.iconKey === 'flask' ? FlaskConical :
    game.iconKey === 'sigma' ? Sigma : Box

  return (
    <div className={`flex shrink-0 items-center justify-center border shadow-inner ${sizeClass} ${accentClasses[game.accent ?? 'indigo']}`}>
      <Icon size={iconSize} strokeWidth={1.8} />
    </div>
  )
}

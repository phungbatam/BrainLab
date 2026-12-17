interface Props {
  label: string
  value: string | number
  hint?: string
  tone?: 'default' | 'accent'
}

export function StatPill({ label, value, hint, tone = 'default' }: Props) {
  const toneClass = tone === 'accent' ? 'text-indigo-300' : 'text-slate-100'
  return (
    <div className="px-3 py-2 rounded-lg bg-slate-800/80 border border-slate-700 min-w-[90px]">
      <div className="text-[10px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className={`text-lg font-semibold leading-tight ${toneClass}`}>{value}</div>
      {hint && <div className="text-[10px] text-slate-500 mt-0.5">{hint}</div>}
    </div>
  )
}

import { COLOR_HEX, FACE_NAMES, type CellValue, type FaceId, type ColorKey } from '../logic/types'

interface Props {
  faceId: FaceId
  grid: CellValue[]
  size: number
  mode: 'view' | 'edit' | 'compare'
  compareTarget?: CellValue[]
  hidden?: boolean
  cellSize?: number
  onCellClick?: (index: number) => void
  hiddenIndices?: boolean[]
}

export function FaceGrid({ faceId, grid, size, mode, compareTarget, hidden, hiddenIndices, cellSize, onCellClick }: Props) {
  const px = cellSize ?? (size <= 4 ? 36 : size <= 6 ? 28 : size <= 8 ? 24 : 20)
  const gap = size <= 5 ? 3 : 2

  return (
    <div className="inline-flex flex-col items-center">
      <div className="mb-1.5 flex items-center gap-1.5">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-700 text-[10px] font-bold text-slate-200">
          {faceId}
        </span>
        <span className="text-[11px] text-slate-300 font-medium">{FACE_NAMES[faceId]}</span>
        <span className="text-[10px] text-slate-500">({size}x{size})</span>
      </div>
      <div
        className="grid p-1.5 rounded-lg bg-slate-800/90 border border-slate-700 shadow-inner"
        style={{ gridTemplateColumns: `repeat(${size}, ${px}px)`, gap: `${gap}px` }}
      >
        {grid.map((value, i) => {
          const targetVal = compareTarget?.[i] ?? null
          const isCorrect = mode === 'compare' && !hidden && value !== null && value === targetVal
          const isWrong = mode === 'compare' && !hidden && (value === null || value !== targetVal)
          const showColor = !hidden && value !== null
          const bg = showColor ? COLOR_HEX[value as ColorKey] : '#1e293b'
          const isHiddenCell = hiddenIndices?.[i] === true

          let border = 'border-slate-600/60'
          if (mode === 'edit' && !hidden) border = 'border-slate-500 hover:border-indigo-400 cursor-pointer'
          if (mode === 'edit' && hiddenIndices && !isHiddenCell) border = 'border-slate-700/40 opacity-70 cursor-not-allowed'
          if (isCorrect) border = 'border-emerald-400 ring-1 ring-emerald-400/70'
          if (isWrong) border = 'border-rose-400 ring-1 ring-rose-400/70'

          return (
            <button
              key={i}
              type="button"
              disabled={mode !== 'edit' || hidden || (hiddenIndices !== undefined && !isHiddenCell)}
              onPointerDown={(event) => {
                event.preventDefault()
                onCellClick?.(i)
              }}
              onPointerEnter={(event) => {
                if (event.buttons === 1) onCellClick?.(i)
              }}
              className={`rounded-[4px] border transition-all relative ${border} ${mode === 'edit' && !hidden ? 'hover:brightness-110 active:scale-95' : 'cursor-default'}`}
              style={{ width: px, height: px, backgroundColor: bg }}
              title={`Mặt ${faceId} - ô ${i + 1}`}
            >
              {isWrong && !hidden && (
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold" style={{ color: value ? '#00000080' : '#f87171' }}>
                  {value === null ? '·' : '×'}
                </span>
              )}
              {isCorrect && !hidden && (
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-emerald-900/60">✓</span>
              )}
              {hidden && <span className="absolute inset-0 rounded-[3px] bg-slate-700/40" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

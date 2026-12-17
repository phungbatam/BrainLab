import { COLOR_HEX, COLOR_NAMES, PALETTE, type ColorKey } from '../logic/types'

interface Props {
  value: ColorKey
  onChange: (c: ColorKey) => void
  disabled?: boolean
}

export function ColorPalette({ value, onChange, disabled }: Props) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs text-slate-400 mr-1">Màu đang chọn:</span>
      {PALETTE.map((c) => (
        <button
          key={c}
          type="button"
          disabled={disabled}
          onClick={() => onChange(c)}
          title={COLOR_NAMES[c]}
          className={`relative w-8 h-8 rounded-md border-2 transition ${
            value === c ? 'border-white ring-2 ring-indigo-400 scale-110' : 'border-slate-600 hover:scale-105'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={{ backgroundColor: COLOR_HEX[c] }}
        >
          {value === c && (
            <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[9px] text-slate-400 whitespace-nowrap">
              {COLOR_NAMES[c]}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

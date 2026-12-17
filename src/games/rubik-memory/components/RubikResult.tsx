import type { GameComponentProps } from '../../../hub/types'
import { FACE_NAMES, PALETTE } from '../logic/types'
import { useRubikStore } from '../store/useRubikStore'
import { CubeNet } from './CubeNet'

export function RubikResult({ onReportResult }: GameComponentProps) {
  const { score, targetCube, answerCube, config, scramble } = useRubikStore()
  if (!score) return null

  const report = () => {
    onReportResult?.({
      gameId: 'rubik-memory',
      label: `Rubik ${config.size}x${config.size} (${config.mode === 'flow-a' ? 'Luồng A' : 'Luồng B'})`,
      correct: score.correct,
      total: score.total,
      percent: score.percent,
      at: Date.now(),
    })
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-4 justify-between">
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">Độ chính xác</div>
            <div className={`text-4xl font-bold ${score.percent >= 80 ? 'text-emerald-400' : score.percent >= 50 ? 'text-amber-300' : 'text-rose-400'}`}>
              {score.percent}%
            </div>
          </div>
          <div className="text-sm text-slate-300 space-y-1">
            <div><span className="text-emerald-400 font-semibold">{score.correct}</span> ô đúng</div>
            <div><span className="text-rose-400 font-semibold">{score.wrong}</span> ô sai / trống</div>
            <div className="text-slate-500">Tổng: {score.total} ô ({config.size}x{config.size} x 6 mặt)</div>
          </div>
        </div>
        <button
          onClick={report}
          className="px-3 py-2 rounded-lg bg-indigo-500/15 border border-indigo-400/40 text-indigo-200 text-sm hover:bg-indigo-500/25 transition"
        >
          Lưu kết quả lên Hub
        </button>
      </div>

      {config.mode === 'flow-b' && scramble.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="text-xs text-slate-400 mb-1">Công thức xáo đã dùng ({scramble.length} bước)</div>
          <div className="font-mono text-sm text-indigo-300 break-words">{scramble.join(' ')}</div>
        </div>
      )}

      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-slate-200 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Đáp án đúng (trạng thái mục tiêu)
          </h4>
          <CubeNet cube={targetCube} size={config.size} mode="view" />
        </div>
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-slate-200 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400" /> Bài làm của bạn (xanh = đúng, đỏ = sai)
          </h4>
          <CubeNet cube={answerCube} size={config.size} mode="compare" compareTarget={targetCube} />
        </div>
      </div>

      <div className="text-[11px] text-slate-500 bg-slate-900/60 border border-slate-800 rounded-lg p-3">
        Quy ước mặt: 1-{FACE_NAMES[1]}, 2-{FACE_NAMES[2]}, 3-{FACE_NAMES[3]}, 4-{FACE_NAMES[4]}, 5-{FACE_NAMES[5]}, 6-{FACE_NAMES[6]}. Bảng màu: {PALETTE.join(', ')}.
      </div>
    </div>
  )
}

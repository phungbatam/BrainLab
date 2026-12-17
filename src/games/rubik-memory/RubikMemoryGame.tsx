import { useEffect, useRef, useState } from 'react'
import type { GameComponentProps } from '../../hub/types'
import { Button } from '../../shared/ui/Button'
import { StatPill } from '../../shared/ui/StatPill'
import { formatTime } from './logic/cube'
import { useRubikStore, getFilledCount, countHidden } from './store/useRubikStore'
import { ColorPalette } from './components/ColorPalette'
import { CubeNet } from './components/CubeNet'
import { RubikControls } from './components/RubikControls'
import { RubikResult } from './components/RubikResult'
import { RubikHistory } from './components/RubikHistory'
import { PALETTE } from './logic/types'

export function RubikMemoryGame({ onReportResult }: GameComponentProps) {
  const {
    config,
    phase,
    targetCube,
    answerCube,
    scramble,
    selectedColor,
    setSelectedColor,
    startMemorize,
    hideAndRecall,
    paintCell,
    submit,
    resetToSetup,
    fillSample,
    clearAnswer,
    hiddenMask,
    playbackIndex,
    playbackCube,
    playbackStates,
    setPlaybackIndex,
  } = useRubikStore()

  const [secondsLeft, setSecondsLeft] = useState(config.memorizeSeconds)
  const [counting, setCounting] = useState(false)
  const hideRef = useRef(hideAndRecall)
  hideRef.current = hideAndRecall

  useEffect(() => {
    if (phase === 'memorize') {
      setSecondsLeft(config.memorizeSeconds)
      setCounting(config.memorizeSeconds > 0)
    } else {
      setCounting(false)
    }
  }, [phase, config.memorizeSeconds])

  useEffect(() => {
    if (!counting) return
    if (secondsLeft <= 0) {
      setCounting(false)
      hideRef.current()
      return
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(id)
  }, [counting, secondsLeft])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const index = Number(event.key) - 1
      if (index >= 0 && index < PALETTE.length) setSelectedColor(PALETTE[index])
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setSelectedColor])

  const totalCells = 6 * config.size * config.size
  const filled = getFilledCount(phase === 'setup' ? targetCube : answerCube)
  const hiddenCount = countHidden(hiddenMask)
  const activeCube =
    phase === 'memorize' && config.mode === 'flow-b'
      ? playbackCube
      : phase === 'recall' || phase === 'result'
        ? answerCube
        : targetCube

  const handleCellClick = (face: 1 | 2 | 3 | 4 | 5 | 6, index: number) => {
    paintCell(face, index)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">Game 1</span>
            <span className="text-xs text-slate-500">Rubik Memory & Scramble Trainer</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Luyện trí nhớ Rubik (6 mặt)</h2>
          <p className="text-slate-400 text-sm mt-1 max-w-3xl">
            Ghi nhớ màu trên 6 mặt Rubik theo bố cục khai triển 2D, sau đó nhập lại để kiểm tra độ chính xác.
            Đang dùng lưới {config.size}x{config.size} ({config.size * config.size} ô/mặt).
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <StatPill label="Pha" value={phaseLabel(phase)} />
          <StatPill label="Kích thước" value={`${config.size}x${config.size}`} hint={`${totalCells} ô tổng`} />
          {phase === 'memorize' && (
            <StatPill
              label="Đếm ngược"
              value={config.memorizeSeconds === 0 ? '∞' : formatTime(secondsLeft)}
              hint={config.memorizeSeconds === 0 ? 'vô hạn' : 'tự ẩn khi hết giờ'}
              tone="accent"
            />
          )}
          {(phase === 'setup' || phase === 'recall') && (
            <StatPill label="Đã tô" value={`${filled}/${totalCells}`} hint={phase === 'setup' ? 'màu mục tiêu' : 'câu trả lời'} />
          )}
          {phase !== 'setup' && <StatPill label="Ô luyện" value={`${hiddenCount}`} hint="đang được ẩn/chấm" />}
        </div>
      </div>

      <RubikControls />

      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">{panelTitle(phase, config.mode)}</h3>
            <p className="text-xs text-slate-400">{panelHint(phase, config.mode)}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {phase === 'setup' && config.mode === 'flow-a' && (
              <>
                <Button variant="secondary" size="sm" onClick={fillSample}>Điền mẫu nhanh</Button>
                <Button variant="ghost" size="sm" onClick={clearAnswer}>Reset về màu chuẩn</Button>
              </>
            )}
            {phase === 'setup' && config.mode === 'flow-b' && (
              <Button variant="secondary" size="sm" onClick={startMemorize}>Xáo ngẫu nhiên &amp; xem</Button>
            )}
            {phase === 'memorize' && (
              <Button onClick={hideAndRecall}>Done - Ẩn màu để nhập lại</Button>
            )}
            {phase === 'recall' && (
              <>
                <Button variant="secondary" size="sm" onClick={fillSample}>Điền mẫu nhanh (test)</Button>
                <Button variant="ghost" size="sm" onClick={clearAnswer}>Xóa câu trả lời</Button>
                <Button onClick={submit}>Nộp bài</Button>
              </>
            )}
            {phase === 'result' && (
              <>
                <Button onClick={startMemorize}>Chơi lại (cùng cấu hình)</Button>
                <Button variant="ghost" onClick={resetToSetup}>Về màn hình thiết lập</Button>
              </>
            )}
          </div>
        </div>

        {(phase === 'setup' || phase === 'recall') && (
          <div className="pt-1">
            <ColorPalette value={selectedColor} onChange={setSelectedColor} />
            <p className="text-[11px] text-slate-500 mt-3">
              Mẹo: chọn màu rồi bấm vào từng ô để tô. Mỗi ô chỉ nhận 1 màu. Có thể dùng “Điền mẫu nhanh” để test.
              {' '}Phím tắt: <span className="text-slate-300">1 Trắng • 2 Vàng • 3 Đỏ • 4 Cam • 5 Xanh lá • 6 Xanh dương</span>. Giữ chuột và kéo để tô nhanh.
            </p>
          </div>
        )}

        {phase === 'memorize' && config.mode === 'flow-b' && scramble.length > 0 && (
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">Công thức xáo ({scramble.length} bước, sinh từ 12 ký hiệu: R, U, R', U', F, r, D, D', L, B, r', L'):</div>
            <div className="font-mono text-sm text-indigo-300 break-words leading-relaxed">{scramble.join('  ')}</div>
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <Button
                variant="secondary"
                size="sm"
                disabled={playbackIndex === 0}
                onClick={() => setPlaybackIndex(playbackIndex - 1)}
              >
                Prev
              </Button>
              <span className="text-xs text-slate-300 font-medium">
                Bước {playbackIndex}/{scramble.length}
                {playbackIndex > 0 ? ` • ${scramble[playbackIndex - 1]}` : ' • Trạng thái ban đầu'}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={playbackIndex >= playbackStates.length - 1}
                onClick={() => setPlaybackIndex(playbackIndex + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {phase !== 'result' && (
          <div className="pt-2">
            <CubeNet
              cube={activeCube}
              size={config.size}
              mode={phase === 'setup' || phase === 'recall' ? 'edit' : 'view'}
              hidden={false}
              hiddenIndices={phase === 'recall' ? hiddenMask : undefined}
              onCellClick={phase === 'setup' || phase === 'recall' ? handleCellClick : undefined}
            />
          </div>
        )}

        {phase === 'result' && <RubikResult onReportResult={onReportResult} />}
      </div>

      <RubikHistory />

      <details className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
        <summary className="cursor-pointer text-sm text-slate-300 font-medium">Ghi chú kỹ thuật & giả định</summary>
        <div className="mt-3 text-xs text-slate-400 space-y-2 leading-relaxed">
          <p><span className="text-slate-200">Quy ước mặt:</span> 1=Trước(Front), 2=Trái(Left), 3=Phải(Right), 4=Dưới(Down), 5=Trên(Up), 6=Sau(Back). Màu chuẩn (solved): 1-Xanh lá, 2-Cam, 3-Đỏ, 4-Vàng, 5-Trắng, 6-Xanh dương.</p>
          <p><span className="text-slate-200">Kích thước lưới:</span> hỗ trợ N x N với N từ 3 đến 10. Mỗi mặt có NxN ô (ví dụ 3x3 = 9 ô/mặt, 4x4 = 16 ô/mặt). UI luôn hiển thị rõ &quot;N x N&quot; và số ô mỗi mặt để tránh nhầm lẫn.</p>
          <p><span className="text-slate-200">Luồng A:</span> người dùng tự tô màu mục tiêu ở màn hình thiết lập → bấm &quot;Bắt đầu ghi nhớ&quot; → màu bị ẩn → nhập lại → &quot;Nộp bài&quot; để chấm %.</p>
          <p><span className="text-slate-200">Luồng B:</span> máy sinh công thức xáo ngẫu nhiên từ 12 ký hiệu {'{R, U, R\', U\', F, r, D, D\', L, B, r\', L\'}'} (mặc định 15 bước, có thể chỉnh), áp dụng lên trạng thái đã giải, hiển thị cho người dùng ghi nhớ, sau đó ẩn và chấm điểm.</p>
          <p><span className="text-slate-200">Giả định về xáo với N &gt; 3:</span> các nước <code>R, L, U, D, F, B</code> và biến thể <code>&apos;</code> xoay lớp ngoài cùng (outer layer) theo quy ước Rubik tiêu chuẩn. Ký hiệu <code>r</code>/<code>r&apos;</code> được xử lý như lớp trong sát mặt phải (wide-move 1 lớp vào trong, tương đương &quot;Rw&quot; một lớp cho mục đích luyện nhớ trạng thái). Với N &gt; 3 mô phỏng này mang tính luyện trí nhớ/quan sát trạng thái (không nhằm thay thế engine WCA đầy đủ cho mọi ký hiệu nâng cao); các ký hiệu khác có thể mở rộng trong <code>src/games/rubik-memory/logic/cube.ts</code>.</p>
        </div>
      </details>
    </div>
  )
}

function phaseLabel(phase: string): string {
  switch (phase) {
    case 'setup': return 'Thiết lập'
    case 'memorize': return 'Ghi nhớ'
    case 'recall': return 'Nhập lại'
    case 'result': return 'Kết quả'
    default: return phase
  }
}

function panelTitle(phase: string, mode: string): string {
  if (phase === 'setup') return mode === 'flow-a' ? 'Bước 1: Nhập màu mục tiêu (Luồng A)' : 'Sẵn sàng xáo Rubik (Luồng B)'
  if (phase === 'memorize') return 'Đang ghi nhớ - Quan sát các mặt'
  if (phase === 'recall') return 'Nhập lại màu theo trí nhớ'
  if (phase === 'result') return 'Kết quả chấm điểm'
  return ''
}

function panelHint(phase: string, mode: string): string {
  if (phase === 'setup' && mode === 'flow-a') return 'Tô màu cho các ô (hoặc dùng "Điền mẫu nhanh"), sau đó bấm "Bắt đầu ghi nhớ (Ẩn màu)".'
  if (phase === 'setup' && mode === 'flow-b') return 'Máy sẽ bắt đầu từ trạng thái đã giải, áp dụng công thức xáo ngẫu nhiên rồi cho bạn ghi nhớ.'
  if (phase === 'memorize') return 'Khi sẵn sàng hãy bấm "Done - Ẩn màu để nhập lại" (hoặc chờ hết giờ nếu có đặt thời gian).'
  if (phase === 'recall') return 'Chọn màu và tô lại từng ô. Bấm "Nộp bài" để hệ thống so sánh với đáp án.'
  if (phase === 'result') return 'Xem % chính xác, số ô đúng/sai và đối chiếu từng mặt.'
  return ''
}

import { useRubikStore } from '../store/useRubikStore'
import type { FaceId, GridSize, RubikMode } from '../logic/types'

export function RubikControls() {
  const { config, phase, setConfig, startMemorize, resetToSetup } = useRubikStore()
  const locked = phase === 'memorize' || phase === 'recall'

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-sm font-semibold text-white">Cấu hình</h3>
          <p className="text-xs text-slate-400">Chọn chế độ, kích thước lưới và thời gian ghi nhớ.</p>
        </div>
        <span className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-full border ${locked ? 'text-amber-300 border-amber-500/30 bg-amber-500/10' : 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10'}`}>
          {locked ? 'Đang chơi' : 'Có thể chỉnh'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <label className="text-sm text-slate-200">
          <span className="block text-xs text-slate-400 mb-1">Luồng chơi</span>
          <select
            disabled={locked}
            value={config.mode}
            onChange={(e) => setConfig({ mode: e.target.value as RubikMode })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          >
            <option value="flow-a">Luồng A: Tự nhập màu → Ẩn → Nhập lại</option>
            <option value="flow-b">Luồng B: Máy xáo → Nhớ → Nhập lại</option>
          </select>
        </label>

        <label className="text-sm text-slate-200">
          <span className="block text-xs text-slate-400 mb-1">Kích thước lưới (N x N)</span>
          <select
            disabled={locked}
            value={config.size}
            onChange={(e) => setConfig({ size: Number(e.target.value) as GridSize })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          >
            {([3,4,5,6,7,8,9,10] as GridSize[]).map((n) => (
              <option key={n} value={n}>{n}x{n} ({n*n} ô/mặt)</option>
            ))}
          </select>
        </label>

        <label className="text-sm text-slate-200">
          <span className="block text-xs text-slate-400 mb-1">Thời gian ghi nhớ (giây)</span>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              max={600}
              disabled={locked}
              value={config.memorizeSeconds}
              onChange={(e) => setConfig({ memorizeSeconds: Math.max(0, Math.min(600, Number(e.target.value) || 0)) })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <span className="text-[10px] text-slate-500">0 = Vô hạn (bấm Done để ẩn)</span>
        </label>

        {config.mode === 'flow-b' && (
          <label className="text-sm text-slate-200">
            <span className="block text-xs text-slate-400 mb-1">Số bước xáo (10-25 khuyến nghị)</span>
            <input
              type="number"
              min={5}
              max={50}
              disabled={locked}
              value={config.scrambleLength}
              onChange={(e) => setConfig({ scrambleLength: Math.max(5, Math.min(50, Number(e.target.value) || 15)) })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />
          </label>
        )}
        <label className="text-sm text-slate-200">
          <span className="block text-xs text-slate-400 mb-1">Độ khó / ô bị ẩn</span>
          <select
            disabled={locked}
            value={config.hiddenMode}
            onChange={(e) => setConfig({ hiddenMode: e.target.value as typeof config.hiddenMode })}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">100% - Ẩn toàn bộ</option>
            <option value="75">75% - Ẩn ngẫu nhiên</option>
            <option value="50">50% - Ẩn ngẫu nhiên</option>
            <option value="25">25% - Ẩn ngẫu nhiên</option>
            <option value="faces">Chỉ ẩn mặt đã chọn</option>
          </select>
        </label>

        {config.hiddenMode === 'faces' && (
          <div className="text-sm text-slate-200">
            <span className="block text-xs text-slate-400 mb-1">Mặt cần ẩn</span>
            <div className="flex gap-1 flex-wrap">
              {([1,2,3,4,5,6] as FaceId[]).map((face) => {
                const active = config.hiddenFaces.includes(face)
                return (
                  <button
                    key={face}
                    type="button"
                    disabled={locked}
                    onClick={() => setConfig({
                      hiddenFaces: active
                        ? config.hiddenFaces.filter((f) => f !== face)
                        : [...config.hiddenFaces, face],
                    })}
                    className={`w-9 h-9 rounded-lg border text-sm font-bold ${active ? 'bg-indigo-500 border-indigo-300 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                  >
                    {face}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={startMemorize}
          disabled={locked}
          className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white text-sm font-medium transition"
        >
          {config.mode === 'flow-a' ? 'Bắt đầu ghi nhớ (Ẩn màu)' : 'Xáo & Bắt đầu ghi nhớ'}
        </button>
        <button
          onClick={resetToSetup}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm transition"
        >
          Reset về ban đầu
        </button>
      </div>
    </div>
  )
}

import { useRubikStore } from '../store/useRubikStore'
import { Button } from '../../../shared/ui/Button'

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(timestamp)
}

export function RubikHistory() {
  const { history, clearHistory } = useRubikStore()
  const best = history.length ? Math.max(...history.map((entry) => entry.percent)) : 0
  const recent = history.slice(0, 5)
  const recentAverage = recent.length
    ? Math.round(recent.reduce((sum, entry) => sum + entry.percent, 0) / recent.length)
    : 0

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-sm font-semibold text-white">Lịch sử gần đây</h3>
          <p className="text-xs text-slate-400">Dữ liệu được lưu trên trình duyệt bằng LocalStorage.</p>
        </div>
        {history.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearHistory}>Xóa lịch sử</Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <div className="text-xs text-slate-400">Điểm cao nhất</div>
          <div className="mt-1 text-2xl font-bold text-emerald-400">{history.length ? `${best}%` : '-'}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <div className="text-xs text-slate-400">TB 5 lượt gần nhất</div>
          <div className="mt-1 text-2xl font-bold text-indigo-300">{recent.length ? `${recentAverage}%` : '-'}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
          <div className="text-xs text-slate-400">Tổng số lượt</div>
          <div className="mt-1 text-2xl font-bold text-white">{history.length}</div>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="text-sm text-slate-500 border border-dashed border-slate-800 rounded-xl p-5 text-center">
          Chưa có lượt chơi nào. Hoàn thành một bài để lưu kết quả.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-xs text-slate-400 border-b border-slate-800">
                <th className="py-2 pr-3 font-medium">Thời gian</th>
                <th className="py-2 px-3 font-medium">Luồng</th>
                <th className="py-2 px-3 font-medium">Lưới</th>
                <th className="py-2 px-3 font-medium">Xáo</th>
                <th className="py-2 px-3 font-medium">Độ chính xác</th>
                <th className="py-2 pl-3 font-medium">Ô đúng/sai</th>
              </tr>
            </thead>
            <tbody>
              {history.slice(0, 10).map((entry) => (
                <tr key={entry.id} className="border-b border-slate-800/70 text-slate-300">
                  <td className="py-2.5 pr-3 whitespace-nowrap">{formatDate(entry.playedAt)}</td>
                  <td className="py-2.5 px-3">{entry.mode === 'flow-a' ? 'A' : 'B'}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{entry.size}x{entry.size}</td>
                  <td className="py-2.5 px-3">{entry.mode === 'flow-b' ? `${entry.scrambleLength} bước` : '-'}</td>
                  <td className="py-2.5 px-3">
                    <span className={`font-semibold ${entry.percent >= 80 ? 'text-emerald-400' : entry.percent >= 50 ? 'text-amber-300' : 'text-rose-400'}`}>
                      {entry.percent}%
                    </span>
                  </td>
                  <td className="py-2.5 pl-3 whitespace-nowrap">{entry.correct}/{entry.wrong}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

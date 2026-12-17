import { Atom, Box, CheckCircle2, FlaskConical, Languages, Sigma } from 'lucide-react'

export function AboutPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Giới thiệu BrainLab</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
          Nền tảng luyện trí nhớ và tư duy bằng phiên ngắn, kết quả minh bạch và module mở rộng.
        </p>
      </div>

      <section className="relative overflow-hidden rounded-2xl border border-indigo-400/10 bg-gradient-to-br from-indigo-500/[0.12] via-[#111827] to-[#0B0F19] p-6">
        <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-cyan-400/[0.07] blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-300">Triết lý luyện tập</span>
          <h2 className="mt-3 text-xl font-bold text-slate-100">Luyện phản xạ, không học thuộc thụ động</h2>
          <p className="mt-2 text-sm leading-7 text-slate-400">
            BrainLab ưu tiên trí nhớ không gian, phản xạ và tư duy logic qua các phiên ngắn gọn.
            Mỗi lượt đều có mục tiêu rõ ràng, đáp án đối chiếu từng ô và lịch sử để người học nhận ra chính xác điểm mạnh, điểm yếu thay vì chỉ nhớ một con điểm.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-500/[0.09] text-indigo-300"><Box size={19} /></div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Quy ước Rubik</h2>
              <p className="text-xs text-slate-500">Bố cục 6 mặt và lưới luyện trí nhớ</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              ['1', 'Trước'], ['2', 'Trái'], ['3', 'Phải'],
              ['4', 'Dưới'], ['5', 'Trên'], ['6', 'Sau'],
            ].map(([number, name]) => (
              <div key={number} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <span className="mr-2 text-xs font-bold text-indigo-300">{number}</span>
                <span className="text-xs text-slate-400">{name}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-6 text-slate-500">
            Hỗ trợ lưới <span className="text-slate-300">3x3 đến 10x10</span>, trong đó mỗi kích thước biểu thị NxN ô trên mỗi mặt.
            Công thức xáo sử dụng tập 12 ký hiệu: <span className="font-mono text-slate-300">R, U, R&apos;, U&apos;, F, r, D, D&apos;, L, B, r&apos;, L&apos;</span>.
          </p>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-500/[0.08] text-emerald-300"><CheckCircle2 size={19} /></div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Cách chấm điểm</h2>
              <p className="text-xs text-slate-500">Đối chiếu minh bạch theo từng ô</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {[
              ['Đúng/sai từng ô', 'Mỗi ô trong đáp án được so sánh với màu mục tiêu cùng vị trí.'],
              ['Độ chính xác', 'Tỷ lệ phần trăm = số ô đúng / tổng số ô được chấm.'],
              ['Màu đối chiếu', 'Khi sai, giao diện giữ ô sai và hiển thị màu đáp án để người học tự phân tích.'],
            ].map(([title, content]) => (
              <div key={title} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div className="text-xs font-semibold text-slate-300">{title}</div>
                <p className="mt-1 text-xs leading-5 text-slate-500">{content}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-200">Lộ trình phát triển</h2>
          <p className="mt-1 text-xs text-slate-500">Các module được đăng ký độc lập thông qua registry và tự xuất hiện trong Hub.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { name: 'Rubik Memory Trainer', status: 'Đang hoạt động', icon: Box, color: 'text-indigo-300 border-indigo-400/15 bg-indigo-500/[0.07]' },
            { name: 'Tiếng Anh', status: 'Sắp ra mắt', icon: Languages, color: 'text-sky-300 border-sky-400/15 bg-sky-500/[0.07]' },
            { name: 'Vật lý', status: 'Sắp ra mắt', icon: Atom, color: 'text-amber-300 border-amber-400/15 bg-amber-500/[0.07]' },
            { name: 'Hóa học', status: 'Sắp ra mắt', icon: FlaskConical, color: 'text-emerald-300 border-emerald-400/15 bg-emerald-500/[0.07]' },
            { name: 'Toán học', status: 'Sắp ra mắt', icon: Sigma, color: 'text-rose-300 border-rose-400/15 bg-rose-500/[0.07]' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.name} className={`rounded-xl border p-4 ${item.color}`}>
                <Icon size={20} />
                <div className="mt-3 text-xs font-semibold text-slate-200">{item.name}</div>
                <div className="mt-1 text-[10px] opacity-75">{item.status}</div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

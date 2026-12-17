import { useMemo, useState } from 'react'
import { BarChart3, Bell, BookOpen, Copy, Eye, KeyRound, Megaphone, Newspaper, Plus, RotateCcw, ShieldCheck, Trash2, Users, X } from 'lucide-react'
import { managedAccounts, type AccountRole, type ManagedAccount } from '../data/accounts'
import { courses, type Course, type CourseTopic, type CourseLevel } from '../data/courses'
import { useAuth } from '../context/AuthContext'
import { hashPassword } from '../utils/crypto'
import {
  readCourseSettings,
  readManagedAccounts,
  readRemovedAccounts,
  readDisabledAccounts,
  saveCourseSettings,
  saveManagedAccounts,
  saveRemovedAccounts,
  saveDisabledAccounts,
  readAnnouncements,
  saveAnnouncements,
  readAdminBlogPosts,
  saveAdminBlogPosts,
  readAdminCustomCourses,
  saveAdminCustomCourses,
  type AdminAnnouncement,
  type AdminBlogPost,
  type CourseAdminSetting,
} from '../services/adminService'

type Tab = 'accounts' | 'courses' | 'posts' | 'announcements' | 'data'

export function AdminPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('accounts')
  const [overrides, setOverrides] = useState<ManagedAccount[]>(() => readManagedAccounts())
  const [removedAccounts, setRemovedAccounts] = useState<string[]>(() => readRemovedAccounts())
  const [disabledAccounts, setDisabledAccounts] = useState<string[]>(() => readDisabledAccounts())
  const [selectedAccount, setSelectedAccount] = useState<ManagedAccount | null>(null)
  const [resetPassword, setResetPassword] = useState('')
  const [courseSettings, setCourseSettings] = useState<CourseAdminSetting[]>(() => readCourseSettings())
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>(() => readAnnouncements())
  const [adminPosts, setAdminPosts] = useState<AdminBlogPost[]>(() => readAdminBlogPosts())
  const [customCourses, setCustomCourses] = useState<Course[]>(() => readAdminCustomCourses())
  const [message, setMessage] = useState('')
  const [draft, setDraft] = useState({
    username: '',
    email: '',
    password: '',
    displayName: '',
    role: 'Học viên' as AccountRole,
  })
  const [announcementDraft, setAnnouncementDraft] = useState({
    title: '',
    message: '',
    level: 'info' as AdminAnnouncement['level'],
    audience: 'Tất cả' as AdminAnnouncement['audience'],
  })
  const [postDraft, setPostDraft] = useState({
    title: '',
    excerpt: '',
    tag: 'Trí nhớ' as AdminBlogPost['tag'],
    content: '',
  })
  const [courseDraft, setCourseDraft] = useState({
    title: '',
    topic: 'Trí nhớ / Logic' as CourseTopic,
    level: 'Cơ bản' as CourseLevel,
    duration: '1 giờ',
    description: '',
  })

  const allAccounts = useMemo(() => {
    const map = new Map(managedAccounts.map((account) => [account.username, account]))
    overrides.forEach((account) => map.set(account.username, account))
    return [...map.values()].filter((account) => !removedAccounts.includes(account.username))
  }, [overrides, removedAccounts])

  const removedAccountDetails = useMemo(
    () => [...managedAccounts, ...overrides].filter((account) => removedAccounts.includes(account.username)),
    [overrides, removedAccounts],
  )

  if (user?.role !== 'Quản trị viên') {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-400/15 bg-rose-500/[0.05] p-6">
        <ShieldCheck size={22} className="text-rose-300" />
        <h1 className="mt-3 text-lg font-bold text-slate-100">Chỉ dành cho quản trị viên</h1>
        <p className="mt-2 text-sm text-slate-500">Phiên hiện tại không có quyền truy cập bảng quản trị.</p>
      </div>
    )
  }

  const createSalt = () => `ADMIN-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`

  const addAccount = async () => {
    setMessage('')
    if (!draft.username.trim() || !draft.email.trim() || !draft.password || !draft.displayName.trim()) {
      setMessage('Vui lòng nhập đầy đủ thông tin tài khoản.')
      return
    }
    if (allAccounts.some((account) => account.username === draft.username.trim().toLowerCase() || account.email === draft.email.trim().toLowerCase())) {
      setMessage('Tên đăng nhập hoặc email đã tồn tại.')
      return
    }
    const salt = createSalt()
    const account: ManagedAccount = {
      username: draft.username.trim().toLowerCase(),
      email: draft.email.trim().toLowerCase(),
      displayName: draft.displayName.trim(),
      role: draft.role,
      salt,
      passwordHash: await hashPassword(draft.password, salt),
      note: 'Tài khoản do quản trị viên tạo',
    }
    const next = [...overrides, account]
    saveManagedAccounts(next)
    setOverrides(next)
    setDraft({ username: '', email: '', password: '', displayName: '', role: 'Học viên' })
    setMessage('Đã tạo tài khoản mới và lưu mã hash/mã salt.')
  }

  const removeAccount = (username: string) => {
    const nextRemoved = [...removedAccounts, username]
    saveRemovedAccounts(nextRemoved)
    setRemovedAccounts(nextRemoved)
    if (overrides.some((account) => account.username === username)) {
      const nextOverrides = overrides.filter((account) => account.username !== username)
      saveManagedAccounts(nextOverrides)
      setOverrides(nextOverrides)
    }
    setMessage(`Đã xóa cấu hình tài khoản "${username}".`)
  }

  const restoreAccount = (username: string) => {
    const next = removedAccounts.filter((item) => item !== username)
    saveRemovedAccounts(next)
    setRemovedAccounts(next)
    setMessage(`Đã khôi phục tài khoản "${username}".`)
  }

  const disableAccount = (username: string) => {
    if (username === user.username) {
      setMessage('Không thể khóa chính tài khoản quản trị đang đăng nhập.')
      return
    }
    const next = [...disabledAccounts, username]
    saveDisabledAccounts(next)
    setDisabledAccounts(next)
    setMessage(`Đã khóa tài khoản "${username}". Phiên đăng nhập hiện tại sẽ bị đăng xuất.`)
  }

  const enableAccount = (username: string) => {
    const next = disabledAccounts.filter((item) => item !== username)
    saveDisabledAccounts(next)
    setDisabledAccounts(next)
    setMessage(`Đã mở khóa tài khoản "${username}".`)
  }

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setMessage(`Đã sao chép ${label}.`)
    } catch {
      setMessage(`Không thể sao chép ${label}.`)
    }
  }

  const resetSelectedPassword = async () => {
    if (!selectedAccount || !resetPassword) {
      setMessage('Vui lòng nhập mật khẩu mới.')
      return
    }
    const salt = `ADMIN-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`
    const updated: ManagedAccount = {
      ...selectedAccount,
      salt,
      passwordHash: await hashPassword(resetPassword, salt),
      note: `${selectedAccount.note ?? 'Tài khoản do quản trị viên quản lý'} · Đã đặt lại mật khẩu`,
    }
    const next = [...overrides.filter((account) => account.username !== selectedAccount.username), updated]
    saveManagedAccounts(next)
    setOverrides(next)
    setSelectedAccount(updated)
    setResetPassword('')
    setMessage(`Đã đặt lại mật khẩu cho "${selectedAccount.username}". Mật khẩu cũ không còn hiệu lực.`)
  }

  const publishAnnouncement = () => {
    if (!announcementDraft.title.trim() || !announcementDraft.message.trim()) {
      setMessage('Vui lòng nhập tiêu đề và nội dung thông báo.')
      return
    }
    const item: AdminAnnouncement = {
      id: `announcement-${Date.now()}`,
      title: announcementDraft.title.trim(),
      message: announcementDraft.message.trim(),
      level: announcementDraft.level,
      audience: announcementDraft.audience,
      createdAt: Date.now(),
    }
    const next = [item, ...announcements]
    saveAnnouncements(next)
    setAnnouncements(next)
    setAnnouncementDraft({ title: '', message: '', level: 'info', audience: 'Tất cả' })
    setMessage('Đã đăng thông báo tới người dùng.')
  }

  const publishPost = () => {
    if (!postDraft.title.trim() || !postDraft.excerpt.trim() || !postDraft.content.trim()) {
      setMessage('Vui lòng nhập tiêu đề, mô tả và nội dung bài viết.')
      return
    }
    const item: AdminBlogPost = {
      id: `admin-post-${Date.now()}`,
      title: postDraft.title.trim(),
      excerpt: postDraft.excerpt.trim(),
      tag: postDraft.tag,
      readTime: '5 phút',
      date: new Intl.DateTimeFormat('vi-VN').format(new Date()),
      sections: [{ heading: 'Nội dung', content: postDraft.content.trim() }],
      published: true,
    }
    const next = [item, ...adminPosts]
    saveAdminBlogPosts(next)
    setAdminPosts(next)
    setPostDraft({ title: '', excerpt: '', tag: 'Trí nhớ', content: '' })
    setMessage('Đã đăng bài viết mới lên Blog.')
  }

  const createCourse = () => {
    if (!courseDraft.title.trim() || !courseDraft.description.trim()) {
      setMessage('Vui lòng nhập tên và mô tả khóa học.')
      return
    }
    const id = `admin-course-${Date.now()}`
    const course: Course = {
      id,
      title: courseDraft.title.trim(),
      topic: courseDraft.topic,
      level: courseDraft.level,
      duration: courseDraft.duration,
      description: courseDraft.description.trim(),
      accent: 'indigo',
      lessons: [],
      modules: [{
        id: `${id}-module-1`,
        title: 'Chương 1: Nền tảng',
        description: 'Nội dung khởi động',
        lessons: [{
          id: `${id}-lesson-1`,
          title: 'Bài đọc mở đầu',
          type: 'article',
          duration: '20 phút',
          summary: 'Giới thiệu khóa học và mục tiêu.',
          content: '## Chào mừng\n\nBài học này do quản trị viên tạo. Thêm nội dung Markdown và công thức KaTeX tại đây.',
        }],
      }],
    }
    course.lessons = course.modules.flatMap((module) => module.lessons)
    const next = [course, ...customCourses]
    saveAdminCustomCourses(next)
    setCustomCourses(next)
    setCourseDraft({ title: '', topic: 'Trí nhớ / Logic', level: 'Cơ bản', duration: '1 giờ', description: '' })
    setMessage('Đã tạo khóa học mới. Người dùng có thể mở ngay trong Academy.')
  }

  const setCourseSetting = (courseId: string, patch: Partial<CourseAdminSetting>) => {
    const existing = courseSettings.find((setting) => setting.courseId === courseId)
    const setting = existing
      ? { ...existing, ...patch }
      : { courseId, published: true, featured: false, ...patch }
    const next = [...courseSettings.filter((item) => item.courseId !== courseId), setting]
    saveCourseSettings(next)
    setCourseSettings(next)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Quản trị hệ thống</h1>
          <p className="mt-1 text-sm text-slate-500">Quản lý tài khoản, khóa học và dữ liệu LocalStorage.</p>
        </div>
        <span className="rounded-full border border-emerald-400/15 bg-emerald-500/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-300">
          Admin: {user.username}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Tài khoản', value: allAccounts.length, Icon: Users },
          { label: 'Khóa học', value: courses.length, Icon: BookOpen },
          { label: 'Bài học', value: courses.reduce((sum, course) => sum + course.lessons.length, 0), Icon: BarChart3 },
          { label: 'Vai trò', value: new Set(allAccounts.map((account) => account.role)).size, Icon: ShieldCheck },
        ].map(({ label, value, Icon }) => {
          return (
            <div key={String(label)} className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-4">
              <div className="flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
                <Icon size={16} className="text-indigo-300" />
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-100">{value}</div>
            </div>
          )
        })}
      </div>

      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#111827]/55 p-2">
        {([
          ['accounts', 'Tài khoản', Users],
          ['courses', 'Khóa học', BookOpen],
          ['posts', 'Đăng bài', Newspaper],
          ['announcements', 'Thông báo', Megaphone],
          ['data', 'Dữ liệu', BarChart3],
        ] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${tab === id ? 'bg-indigo-500/15 text-indigo-200' : 'text-slate-500 hover:bg-white/[0.04]'}`}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {message && <div className="rounded-xl border border-indigo-400/15 bg-indigo-500/[0.07] px-4 py-3 text-xs text-indigo-200">{message}</div>}

      {tab === 'accounts' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[360px_1fr]">
          <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Plus size={16} className="text-indigo-300" /> Cấp tài khoản mới</h2>
            <div className="mt-4 space-y-3">
              {[
                ['username', 'Tên đăng nhập'],
                ['email', 'Email'],
                ['displayName', 'Tên hiển thị'],
              ].map(([field, label]) => (
                <label key={field} className="block text-xs text-slate-400">{label}
                  <input value={draft[field as 'username' | 'email' | 'displayName']} onChange={(event) => setDraft((current) => ({ ...current, [field]: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200 outline-none focus:border-indigo-400/30" />
                </label>
              ))}
              <label className="block text-xs text-slate-400">Vai trò
                <select value={draft.role} onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value as AccountRole }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200">
                  <option value="Học viên">Học viên</option>
                  <option value="Giảng viên">Giảng viên</option>
                  <option value="Demo">Demo</option>
                  <option value="Quản trị viên">Quản trị viên</option>
                </select>
              </label>
              <label className="block text-xs text-slate-400">Mật khẩu khởi tạo
                <input type="password" value={draft.password} onChange={(event) => setDraft((current) => ({ ...current, password: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200 outline-none focus:border-indigo-400/30" />
              </label>
              <button type="button" onClick={addAccount} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 text-xs font-semibold text-white hover:bg-indigo-400">
                <KeyRound size={14} /> Tạo tài khoản an toàn
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
            <h2 className="text-sm font-semibold text-slate-200">Danh sách tài khoản</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] text-left text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    <th className="py-2">Tài khoản</th><th className="py-2">Vai trò</th><th className="py-2">Email</th><th className="py-2 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {allAccounts.map((account) => (
                    <tr key={account.username} className="border-b border-white/[0.05] text-xs text-slate-300">
                      <td className="py-3"><div className="font-semibold">{account.displayName}</div><div className="mt-0.5 text-[10px] text-slate-600">@{account.username}</div></td>
                      <td className="py-3">{account.role}</td>
                      <td className="py-3 text-slate-500">{account.email}</td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button type="button" onClick={() => { setSelectedAccount(account); setResetPassword('') }} className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/15 px-2 py-1.5 text-[11px] text-indigo-300 hover:bg-indigo-500/[0.08]"><Eye size={12} /> Chi tiết</button>
                          {disabledAccounts.includes(account.username) ? (
                            <button type="button" onClick={() => enableAccount(account.username)} className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/15 px-2 py-1.5 text-[11px] text-emerald-300 hover:bg-emerald-500/[0.08]"><RotateCcw size={12} /> Mở khóa</button>
                          ) : (
                            <button type="button" onClick={() => disableAccount(account.username)} className="inline-flex items-center gap-1 rounded-lg border border-amber-400/15 px-2 py-1.5 text-[11px] text-amber-300 hover:bg-amber-500/[0.08]"><ShieldCheck size={12} /> Khóa</button>
                          )}
                          <button type="button" onClick={() => removeAccount(account.username)} className="inline-flex items-center gap-1 rounded-lg border border-rose-400/15 px-2 py-1.5 text-[11px] text-rose-300 hover:bg-rose-500/[0.08]"><Trash2 size={12} /> Xóa</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'accounts' && removedAccountDetails.length > 0 && (
        <section className="rounded-2xl border border-rose-400/10 bg-rose-500/[0.025] p-5">
          <h2 className="text-sm font-semibold text-slate-200">Tài khoản đã xóa / vô hiệu</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {removedAccountDetails.map((account) => (
              <button
                key={account.username}
                type="button"
                onClick={() => restoreAccount(account.username)}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/15 bg-emerald-500/[0.05] px-3 py-2 text-xs text-emerald-300 hover:bg-emerald-500/[0.10]"
              >
                <RotateCcw size={13} /> Khôi phục @{account.username}
              </button>
            ))}
          </div>
        </section>
      )}

      {selectedAccount && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/[0.09] bg-[#111827] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-300">Thông tin bảo mật tài khoản</div>
                <h2 className="mt-1 text-lg font-bold text-slate-100">{selectedAccount.displayName}</h2>
              </div>
              <button type="button" onClick={() => setSelectedAccount(null)} className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.05]"><X size={16} /></button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ['Tên đăng nhập', selectedAccount.username],
                ['Email', selectedAccount.email],
                ['Vai trò', selectedAccount.role],
                ['Mật khẩu gốc', 'Không lưu / không thể xem'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                  <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
                  <div className="mt-1 break-all text-xs font-semibold text-slate-300">{value}</div>
                </div>
              ))}
            </div>

            <div className="mt-3 space-y-2">
              {[
                ['Salt', selectedAccount.salt],
                ['Password hash', selectedAccount.passwordHash],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-white/[0.06] bg-[#090D16]/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</span>
                    <button type="button" onClick={() => copyText(value, label)} className="inline-flex items-center gap-1 text-[10px] text-indigo-300"><Copy size={11} /> Sao chép</button>
                  </div>
                  <div className="mt-1 break-all font-mono text-[11px] leading-5 text-slate-400">{value}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-white/[0.07] pt-4">
              <label className="block text-xs text-slate-400">Đặt mật khẩu mới
                <input type="password" value={resetPassword} onChange={(event) => setResetPassword(event.target.value)} placeholder="Nhập mật khẩu mới" className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200 outline-none focus:border-indigo-400/30" />
              </label>
              <button type="button" onClick={resetSelectedPassword} className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-500 px-3 text-xs font-semibold text-white hover:bg-indigo-400">
                <KeyRound size={14} /> Đặt lại & tạo hash mới
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[360px_1fr]">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.018] p-4">
              <h2 className="text-sm font-semibold text-slate-200">Tạo khóa học mới</h2>
              <div className="mt-4 space-y-3">
                <label className="block text-xs text-slate-400">Tên khóa học
                  <input value={courseDraft.title} onChange={(event) => setCourseDraft((current) => ({ ...current, title: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200" />
                </label>
                <label className="block text-xs text-slate-400">Chuyên ngành
                  <select value={courseDraft.topic} onChange={(event) => setCourseDraft((current) => ({ ...current, topic: event.target.value as CourseTopic }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-xs text-slate-200">
                    {(['Ethical Hacking','Security','Toán Học','Vật Lý','Hóa Học','Trí nhớ / Logic'] as CourseTopic[]).map((topic) => <option key={topic}>{topic}</option>)}
                  </select>
                </label>
                <label className="block text-xs text-slate-400">Cấp độ
                  <select value={courseDraft.level} onChange={(event) => setCourseDraft((current) => ({ ...current, level: event.target.value as CourseLevel }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-xs text-slate-200">
                    <option>Cơ bản</option><option>Trung cấp</option><option>Nâng cao</option>
                  </select>
                </label>
                <label className="block text-xs text-slate-400">Thời lượng
                  <input value={courseDraft.duration} onChange={(event) => setCourseDraft((current) => ({ ...current, duration: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200" />
                </label>
                <label className="block text-xs text-slate-400">Mô tả
                  <textarea value={courseDraft.description} onChange={(event) => setCourseDraft((current) => ({ ...current, description: event.target.value }))} rows={4} className="mt-1 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 py-2 text-sm text-slate-200" />
                </label>
                <button type="button" onClick={createCourse} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 text-xs font-semibold text-white"><Plus size={14} /> Tạo khóa học</button>
              </div>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200">Khóa học do admin tạo ({customCourses.length})</h2>
              <div className="mt-3 space-y-2">
                {customCourses.length ? customCourses.map((course) => (
                  <div key={course.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                    <div><div className="text-xs font-semibold text-slate-300">{course.title}</div><div className="mt-1 text-[10px] text-slate-600">{course.topic} · {course.level}</div></div>
                    <button type="button" onClick={() => { const next = customCourses.filter((item) => item.id !== course.id); saveAdminCustomCourses(next); setCustomCourses(next) }} className="text-rose-300"><Trash2 size={14} /></button>
                  </div>
                )) : <div className="rounded-xl border border-dashed border-white/[0.08] p-8 text-center text-xs text-slate-600">Chưa có khóa học do admin tạo.</div>}
              </div>
            </div>
          </div>

          <h2 className="text-sm font-semibold text-slate-200">Quản lý khóa học</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {courses.map((course) => {
              const setting = courseSettings.find((item) => item.courseId === course.id)
              const published = setting?.published ?? true
              const featured = setting?.featured ?? false
              return (
                <div key={course.id} className="rounded-xl border border-white/[0.06] bg-white/[0.018] p-4">
                  <div className="text-sm font-semibold text-slate-300">{course.title}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{course.topic} · {course.modules.length} chương · {course.lessons.length} bài</div>
                  <div className="mt-4 flex gap-2">
                    <button type="button" onClick={() => setCourseSetting(course.id, { published: !published })} className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${published ? 'border-emerald-400/15 text-emerald-300' : 'border-slate-700 text-slate-500'}`}>{published ? 'Đang xuất bản' : 'Đã ẩn'}</button>
                    <button type="button" onClick={() => setCourseSetting(course.id, { featured: !featured })} className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${featured ? 'border-indigo-400/20 text-indigo-300' : 'border-slate-700 text-slate-500'}`}>{featured ? 'Nổi bật' : 'Đặt nổi bật'}</button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {tab === 'data' && (
        <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
          <h2 className="text-sm font-semibold text-slate-200">Bản đồ dữ liệu LocalStorage</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[
              ['Tài khoản runtime', 'brainlab-admin-account-overrides'],
              ['Thông báo', 'brainlab-admin-announcements'],
              ['Bài viết admin', 'brainlab-admin-blog-posts'],
              ['Khóa học admin', 'brainlab-admin-custom-courses'],
              ['Cài đặt khóa học', 'brainlab-course-settings'],
              ['Phiên đăng nhập', 'brainlab-auth-session'],
            ].map(([label, key]) => (
              <div key={key} className="rounded-xl border border-white/[0.06] bg-white/[0.018] p-4">
                <div className="text-xs text-slate-400">{label}</div>
                <div className="mt-1 break-all font-mono text-[10px] text-slate-600">{key}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'posts' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[380px_1fr]">
          <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Newspaper size={16} className="text-indigo-300" /> Đăng bài Blog</h2>
            <div className="mt-4 space-y-3">
              <label className="block text-xs text-slate-400">Tiêu đề
                <input value={postDraft.title} onChange={(event) => setPostDraft((current) => ({ ...current, title: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200" />
              </label>
              <label className="block text-xs text-slate-400">Thẻ
                <select value={postDraft.tag} onChange={(event) => setPostDraft((current) => ({ ...current, tag: event.target.value as AdminBlogPost['tag'] }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200">
                  {(['Trí nhớ', 'Toán', 'Lý', 'Hóa', 'Tiếng Anh'] as const).map((tag) => <option key={tag}>{tag}</option>)}
                </select>
              </label>
              <label className="block text-xs text-slate-400">Mô tả ngắn
                <textarea value={postDraft.excerpt} onChange={(event) => setPostDraft((current) => ({ ...current, excerpt: event.target.value }))} rows={3} className="mt-1 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 py-2 text-sm text-slate-200" />
              </label>
              <label className="block text-xs text-slate-400">Nội dung Markdown
                <textarea value={postDraft.content} onChange={(event) => setPostDraft((current) => ({ ...current, content: event.target.value }))} rows={8} className="mt-1 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 py-2 font-mono text-xs text-slate-200" />
              </label>
              <button type="button" onClick={publishPost} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 text-xs font-semibold text-white"><Newspaper size={14} /> Đăng bài</button>
            </div>
          </section>
          <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
            <h2 className="text-sm font-semibold text-slate-200">Bài viết do admin đăng ({adminPosts.length})</h2>
            <div className="mt-4 space-y-2">
              {adminPosts.length ? adminPosts.map((post) => (
                <div key={post.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                  <div><div className="text-xs font-semibold text-slate-300">{post.title}</div><div className="mt-1 text-[10px] text-slate-600">{post.tag} · {post.date}</div></div>
                  <button type="button" onClick={() => { const next = adminPosts.filter((item) => item.id !== post.id); saveAdminBlogPosts(next); setAdminPosts(next) }} className="text-rose-300"><Trash2 size={14} /></button>
                </div>
              )) : <div className="rounded-xl border border-dashed border-white/[0.08] p-8 text-center text-xs text-slate-600">Chưa có bài viết do admin đăng.</div>}
            </div>
          </section>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[380px_1fr]">
          <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Megaphone size={16} className="text-indigo-300" /> Đăng thông báo</h2>
            <div className="mt-4 space-y-3">
              <label className="block text-xs text-slate-400">Tiêu đề
                <input value={announcementDraft.title} onChange={(event) => setAnnouncementDraft((current) => ({ ...current, title: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200" />
              </label>
              <label className="block text-xs text-slate-400">Nội dung
                <textarea value={announcementDraft.message} onChange={(event) => setAnnouncementDraft((current) => ({ ...current, message: event.target.value }))} rows={5} className="mt-1 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 py-2 text-sm text-slate-200" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs text-slate-400">Mức độ
                  <select value={announcementDraft.level} onChange={(event) => setAnnouncementDraft((current) => ({ ...current, level: event.target.value as AdminAnnouncement['level'] }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-2 text-xs text-slate-200">
                    <option value="info">Thông tin</option><option value="success">Thành công</option><option value="warning">Cảnh báo</option>
                  </select>
                </label>
                <label className="text-xs text-slate-400">Đối tượng
                  <select value={announcementDraft.audience} onChange={(event) => setAnnouncementDraft((current) => ({ ...current, audience: event.target.value as AdminAnnouncement['audience'] }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-2 text-xs text-slate-200">
                    <option>Tất cả</option><option>Học viên</option><option>Quản trị viên</option>
                  </select>
                </label>
              </div>
              <button type="button" onClick={publishAnnouncement} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 text-xs font-semibold text-white"><Bell size={14} /> Phát thông báo</button>
            </div>
          </section>
          <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
            <h2 className="text-sm font-semibold text-slate-200">Thông báo đã phát ({announcements.length})</h2>
            <div className="mt-4 space-y-2">
              {announcements.length ? announcements.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                  <div><div className="text-xs font-semibold text-slate-300">{item.title}</div><div className="mt-1 text-xs leading-5 text-slate-500">{item.message}</div><div className="mt-1 text-[10px] text-slate-600">{item.audience} · {item.level}</div></div>
                  <button type="button" onClick={() => { const next = announcements.filter((entry) => entry.id !== item.id); saveAnnouncements(next); setAnnouncements(next) }} className="text-rose-300"><Trash2 size={14} /></button>
                </div>
              )) : <div className="rounded-xl border border-dashed border-white/[0.08] p-8 text-center text-xs text-slate-600">Chưa có thông báo.</div>}
            </div>
          </section>
        </div>
      )}

      {tab === 'courses' && (
        <section className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5">
          <h2 className="text-sm font-semibold text-slate-200">Quản lý khóa học</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-[360px_1fr]">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.018] p-4">
              <h3 className="text-sm font-semibold text-slate-200">Tạo khóa học mới</h3>
              <div className="mt-4 space-y-3">
                <label className="block text-xs text-slate-400">Tên khóa học
                  <input value={courseDraft.title} onChange={(event) => setCourseDraft((current) => ({ ...current, title: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200" />
                </label>
                <label className="block text-xs text-slate-400">Chuyên ngành
                  <select value={courseDraft.topic} onChange={(event) => setCourseDraft((current) => ({ ...current, topic: event.target.value as CourseTopic }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-xs text-slate-200">
                    {(['Ethical Hacking','Security','Toán Học','Vật Lý','Hóa Học','Trí nhớ / Logic'] as CourseTopic[]).map((topic) => <option key={topic}>{topic}</option>)}
                  </select>
                </label>
                <label className="block text-xs text-slate-400">Cấp độ
                  <select value={courseDraft.level} onChange={(event) => setCourseDraft((current) => ({ ...current, level: event.target.value as CourseLevel }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-xs text-slate-200">
                    <option>Cơ bản</option><option>Trung cấp</option><option>Nâng cao</option>
                  </select>
                </label>
                <label className="block text-xs text-slate-400">Thời lượng
                  <input value={courseDraft.duration} onChange={(event) => setCourseDraft((current) => ({ ...current, duration: event.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 text-sm text-slate-200" />
                </label>
                <label className="block text-xs text-slate-400">Mô tả
                  <textarea value={courseDraft.description} onChange={(event) => setCourseDraft((current) => ({ ...current, description: event.target.value }))} rows={4} className="mt-1 w-full rounded-lg border border-white/[0.07] bg-[#090D16]/60 px-3 py-2 text-sm text-slate-200" />
                </label>
                <button type="button" onClick={createCourse} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 text-xs font-semibold text-white"><Plus size={14} /> Tạo khóa học</button>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Kho khóa học do admin tạo ({customCourses.length})</h3>
              <div className="mt-3 space-y-2">
                {customCourses.length ? customCourses.map((course) => (
                  <div key={course.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                    <div><div className="text-xs font-semibold text-slate-300">{course.title}</div><div className="mt-1 text-[10px] text-slate-600">{course.topic} · {course.level}</div></div>
                    <button type="button" onClick={() => { const next = customCourses.filter((item) => item.id !== course.id); saveAdminCustomCourses(next); setCustomCourses(next) }} className="text-rose-300"><Trash2 size={14} /></button>
                  </div>
                )) : <div className="rounded-xl border border-dashed border-white/[0.08] p-8 text-center text-xs text-slate-600">Chưa có khóa học do admin tạo.</div>}
              </div>
              <h3 className="mt-5 text-sm font-semibold text-slate-200">Xuất bản khóa học có sẵn</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {courses.map((course) => {
                  const setting = courseSettings.find((item) => item.courseId === course.id)
                  const published = setting?.published ?? true
                  const featured = setting?.featured ?? false
                  return (
                    <div key={course.id} className="rounded-xl border border-white/[0.06] bg-white/[0.018] p-3">
                      <div className="text-xs font-semibold text-slate-300">{course.title}</div>
                      <div className="mt-1 text-[10px] text-slate-500">{course.topic} · {course.modules.length} chương</div>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => setCourseSetting(course.id, { published: !published })} className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${published ? 'border-emerald-400/15 text-emerald-300' : 'border-slate-700 text-slate-500'}`}>{published ? 'Đang xuất bản' : 'Đã ẩn'}</button>
                        <button type="button" onClick={() => setCourseSetting(course.id, { featured: !featured })} className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${featured ? 'border-indigo-400/20 text-indigo-300' : 'border-slate-700 text-slate-500'}`}>{featured ? 'Nổi bật' : 'Đặt nổi bật'}</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

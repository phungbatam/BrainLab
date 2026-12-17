import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle2, ChevronDown, ChevronRight, Clock3, GraduationCap, Loader2, PlayCircle, Search } from 'lucide-react'
import { courses, courseTopics, type Course, type CourseLesson, type CourseModule } from '../data/courses'
import { MarkdownContent } from '../components/MarkdownContent'
import { CourseArtwork } from '../components/academy/CourseArtwork'
import { useAuth } from '../context/AuthContext'
import { readAdminCustomCourses, readCourseSettings } from '../services/adminService'

const courseMarkdownFiles = import.meta.glob('/src/content/courses/**/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>

interface ProgressMap { enrolled: boolean; completed: string[] }
interface Props { onWorkspaceChange?: (courseTitle: string | null) => void }

const progressKey = (email?: string) => `brainlab-course-progress:${email ?? 'guest'}`

function readProgress(email?: string): Record<string, ProgressMap> {
  try {
    return JSON.parse(localStorage.getItem(progressKey(email)) ?? '{}') as Record<string, ProgressMap>
  } catch {
    return {}
  }
}

function getAllLessons(course: Course): CourseLesson[] {
  return course.modules.flatMap((module) => module.lessons)
}

export function AcademyPage({ onWorkspaceChange }: Props) {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState<(typeof courseTopics)[number]>('Tất cả')
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null)
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null)
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({})
  const [progress, setProgress] = useState<Record<string, ProgressMap>>(() => readProgress(user?.email))
  const [markdownContent, setMarkdownContent] = useState<string | null>(null)
  const [markdownStatus, setMarkdownStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [markdownError, setMarkdownError] = useState('')

  useEffect(() => setProgress(readProgress(user?.email)), [user?.email])

  const allCourses = useMemo(() => {
    const settings = readCourseSettings()
    const visibleStatic = courses.filter((course) =>
      settings.find((setting) => setting.courseId === course.id)?.published !== false,
    )
    return [...readAdminCustomCourses(), ...visibleStatic]
  }, [])

  useEffect(() => {
    onWorkspaceChange?.(selectedCourseId ? allCourses.find((course) => course.id === selectedCourseId)?.title ?? null : null)
  }, [selectedCourseId, onWorkspaceChange, allCourses])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return allCourses.filter((course) => {
      const topicMatches = topic === 'Tất cả' || course.topic === topic
      const searchMatches = !normalized ||
        course.title.toLowerCase().includes(normalized) ||
        course.description.toLowerCase().includes(normalized) ||
        course.topic.toLowerCase().includes(normalized) ||
        getAllLessons(course).some((lesson) => lesson.title.toLowerCase().includes(normalized))
      return topicMatches && searchMatches
    })
  }, [query, topic, allCourses])

  const selectedCourse = allCourses.find((course) => course.id === selectedCourseId) ?? null
  const allLessons = selectedCourse ? getAllLessons(selectedCourse) : []
  const selectedLesson = allLessons.find((lesson) => lesson.id === selectedLessonId) ?? null

  useEffect(() => {
    if (!selectedLesson || selectedLesson.type !== 'article') {
      setMarkdownStatus('idle')
      setMarkdownContent(null)
      setMarkdownError('')
      return
    }

    if (!selectedLesson.docPath) {
      setMarkdownStatus(selectedLesson.content ? 'ready' : 'error')
      setMarkdownContent(selectedLesson.content ?? null)
      setMarkdownError(selectedLesson.content ? '' : `Bài đọc "${selectedLesson.title}" chưa có docPath hoặc nội dung fallback.`)
      return
    }

    let cancelled = false
    setMarkdownStatus('loading')
    setMarkdownContent(null)
    setMarkdownError('')
    const loader = courseMarkdownFiles[selectedLesson.docPath]
    if (!loader) {
      setMarkdownStatus('error')
      setMarkdownError(`Không tìm thấy file Markdown: ${selectedLesson.docPath}`)
      return
    }

    loader()
      .then((markdown) => {
        if (cancelled) return
        setMarkdownContent(markdown)
        setMarkdownStatus('ready')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setMarkdownStatus('error')
        setMarkdownError(`Không thể nạp ${selectedLesson.docPath}${error instanceof Error ? `: ${error.message}` : ''}`)
      })

    return () => {
      cancelled = true
    }
  }, [selectedLesson?.id, selectedLesson?.docPath, selectedLesson?.content])

  const saveProgress = (next: Record<string, ProgressMap>) => {
    setProgress(next)
    localStorage.setItem(progressKey(user?.email), JSON.stringify(next))
  }

  const getPercent = (course: Course) => {
    const completed = progress[course.id]?.completed.length ?? 0
    const total = getAllLessons(course).length
    return total ? Math.round((completed / total) * 100) : 0
  }

  const openCourse = (course: Course) => {
    const current = progress[course.id]
    if (!current?.enrolled) {
      saveProgress({
        ...progress,
        [course.id]: { enrolled: true, completed: current?.completed ?? [] },
      })
    }
    setSelectedCourseId(course.id)
    setSelectedLessonId(getAllLessons(course)[0]?.id ?? null)
    setOpenModules(Object.fromEntries(course.modules.map((module) => [module.id, true])))
  }

  const toggleLesson = (course: Course, lesson: CourseLesson) => {
    const current = progress[course.id] ?? { enrolled: true, completed: [] }
    const completed = current.completed.includes(lesson.id)
      ? current.completed.filter((id) => id !== lesson.id)
      : [...current.completed, lesson.id]
    saveProgress({ ...progress, [course.id]: { enrolled: true, completed } })
  }

  const goLesson = (lessonId: string) => setSelectedLessonId(lessonId)

  const lessonIndex = selectedLesson ? allLessons.findIndex((lesson) => lesson.id === selectedLesson.id) : -1
  const previousLesson = lessonIndex > 0 ? allLessons[lessonIndex - 1] : null
  const nextLesson = lessonIndex >= 0 && lessonIndex < allLessons.length - 1 ? allLessons[lessonIndex + 1] : null

  if (selectedCourse) {
    const courseProgress = progress[selectedCourse.id]
    const percent = getPercent(selectedCourse)
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => { setSelectedCourseId(null); setSelectedLessonId(null); onWorkspaceChange?.(null) }} className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs text-slate-400 hover:bg-white/[0.04] hover:text-slate-200">
          <ArrowLeft size={14} /> Quay lại danh sách khóa học
        </button>

        <section className="relative min-h-[150px] overflow-hidden rounded-2xl border border-white/[0.08] p-5 md:p-7">
          <CourseArtwork course={selectedCourse} variant="header" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-slate-950/10" />
          <div className="relative z-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-300/20 bg-emerald-500/[0.12] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-200">Miễn phí 100%</span>
              <span className="rounded-full border border-white/[0.12] bg-black/15 px-2.5 py-1 text-[10px] font-medium text-slate-200">{selectedCourse.topic}</span>
              <span className="rounded-full border border-white/[0.12] bg-black/15 px-2.5 py-1 text-[10px] text-slate-200">{selectedCourse.level}</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white md:text-3xl">{selectedCourse.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200/80">{selectedCourse.description}</p>
          </div>
        </section>

        <div className="grid min-h-[680px] grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]/60 xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="border-b border-white/[0.07] bg-[#0B0F19]/60 p-4 xl:max-h-[calc(100vh-190px)] xl:overflow-y-auto xl:border-b-0 xl:border-r">
            <div className="mb-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-300">Miễn phí 100%</div>
                  <h1 className="mt-1 text-lg font-bold leading-6 text-slate-100">{selectedCourse.title}</h1>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>Tiến độ khóa học</span><span className="font-semibold text-indigo-300">{percent}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${percent}%` }} />
              </div>
            </div>

            <div className="space-y-2">
              {selectedCourse.modules.map((module: CourseModule, moduleIndex) => {
                const open = openModules[module.id] ?? true
                const moduleDone = module.lessons.every((lesson) => courseProgress?.completed.includes(lesson.id))
                return (
                  <div key={module.id} className="overflow-hidden rounded-xl border border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => setOpenModules((current) => ({ ...current, [module.id]: !open }))}
                      className="flex w-full items-center gap-2 px-3 py-3 text-left"
                    >
                      {open ? <ChevronDown size={15} className="shrink-0 text-slate-500" /> : <ChevronRight size={15} className="shrink-0 text-slate-500" />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-slate-300">{module.title}</span>
                        <span className="mt-0.5 block text-[10px] text-slate-600">Chương {moduleIndex + 1} · {module.lessons.length} bài</span>
                      </span>
                      {moduleDone && <CheckCircle2 size={14} className="text-emerald-400" />}
                    </button>
                    {open && (
                      <div className="border-t border-white/[0.05] px-2 py-1.5">
                        {module.lessons.map((lesson) => {
                          const done = courseProgress?.completed.includes(lesson.id) ?? false
                          const active = selectedLessonId === lesson.id
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => goLesson(lesson.id)}
                              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${active ? 'bg-indigo-500/12 text-indigo-200 ring-1 ring-inset ring-indigo-400/15' : 'text-slate-400 hover:bg-white/[0.04]'}`}
                            >
                              {done ? <CheckCircle2 size={14} className="shrink-0 text-emerald-400" /> : lesson.type === 'video' ? <PlayCircle size={14} className="shrink-0 text-slate-500" /> : <span className="h-3 w-3 shrink-0 rounded-sm border border-slate-600" />}
                              <span className="min-w-0 flex-1">
                                <span className="block truncate">{lesson.title}</span>
                                <span className="mt-0.5 block text-[10px] text-slate-600">{lesson.type === 'video' ? 'Video' : 'Bài đọc'} · {lesson.duration}</span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </aside>

          <section className="min-w-0">
            {selectedLesson ? (
              <>
                <div className="border-b border-white/[0.07] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-300">
                        {selectedLesson.type === 'video' ? 'Video bài giảng' : 'Bài đọc'}
                      </div>
                      <h2 className="mt-1 text-xl font-bold text-slate-100">{selectedLesson.title}</h2>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-500"><Clock3 size={13} /> {selectedLesson.duration}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{selectedLesson.summary}</p>
                </div>

                <div className="p-4 md:p-6">
                  {selectedLesson.type === 'video' ? (
                    <div className="space-y-5">
                      {selectedLesson.videoUrl ? (
                        <div className="aspect-video overflow-hidden rounded-2xl border border-white/[0.08] bg-black">
                          <iframe className="h-full w-full" src={selectedLesson.videoUrl} title={selectedLesson.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                        </div>
                      ) : (
                        <div className="aspect-video overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-indigo-950/70 via-slate-950 to-cyan-950/30">
                          <div className="flex h-full items-center justify-center">
                            <div className="text-center">
                              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-indigo-300/20 bg-indigo-500/15 text-indigo-200"><PlayCircle size={32} /></div>
                              <div className="mt-3 text-sm font-semibold text-slate-300">Trình phát video mẫu</div>
                              <div className="mt-1 text-xs text-slate-500">Video thực sẽ xuất hiện khi thêm URL YouTube hoặc MP4.</div>
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.018] p-4">
                        <h3 className="text-sm font-semibold text-slate-200">Tóm tắt ý chính</h3>
                        <MarkdownContent className="mt-2 text-sm leading-7 text-slate-400">{selectedLesson.content ?? ''}</MarkdownContent>
                      </div>
                    </div>
                  ) : (
                    <article className="mx-auto max-w-4xl rounded-2xl border border-white/[0.06] bg-[#0B0F19]/30 p-5 md:p-7">
                      {markdownStatus === 'loading' && (
                        <div className="flex items-center gap-2 py-8 text-sm text-slate-400">
                          <Loader2 size={18} className="animate-spin text-indigo-300" />
                          Đang tải tài liệu Markdown...
                        </div>
                      )}
                      {markdownStatus === 'error' && (
                        <div className="flex items-start gap-3 rounded-xl border border-rose-400/15 bg-rose-500/[0.06] p-4 text-sm text-rose-300">
                          <AlertCircle size={18} className="mt-0.5 shrink-0" />
                          <div>
                            <div className="font-semibold">Không thể tải tài liệu</div>
                            <div className="mt-1 text-xs leading-5 opacity-80">{markdownError}</div>
                          </div>
                        </div>
                      )}
                      {markdownStatus === 'ready' && markdownContent && (
                        <MarkdownContent className="text-sm leading-7 text-slate-400">{markdownContent}</MarkdownContent>
                      )}
                    </article>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
                    <button type="button" disabled={!previousLesson} onClick={() => previousLesson && goLesson(previousLesson.id)} className="rounded-xl border border-white/[0.07] px-4 py-2.5 text-sm text-slate-400 hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-40">
                      ← Bài trước
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleLesson(selectedCourse, selectedLesson)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${courseProgress?.completed.includes(selectedLesson.id) ? 'border border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-300' : 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/15 hover:bg-indigo-400'}`}
                    >
                      <CheckCircle2 size={16} />
                      {courseProgress?.completed.includes(selectedLesson.id) ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
                    </button>
                    <button type="button" disabled={!nextLesson} onClick={() => nextLesson && goLesson(nextLesson.id)} className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40">
                      Bài tiếp theo →
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 text-center text-sm text-slate-500">Chọn một bài học để bắt đầu.</div>
            )}
          </section>
        </div>
      </div>
    )
  }

  const totalLessons = allCourses.reduce((sum, course) => sum + getAllLessons(course).length, 0)
  const overallCompleted = allCourses.reduce((sum, course) => sum + (progress[course.id]?.completed.length ?? 0), 0)
  const overallPercent = totalLessons ? Math.round((overallCompleted / totalLessons) * 100) : 0

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-2xl border border-emerald-400/10 bg-gradient-to-br from-emerald-500/[0.12] via-[#111827] to-indigo-500/[0.08] p-5 md:p-6">
        <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-emerald-400/[0.08] blur-3xl" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/[0.08] px-3 py-1 text-xs font-bold text-emerald-300">
              <GraduationCap size={14} /> Miễn phí 100%
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-100">Academy BrainLab</h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">Học kiến thức đa chuyên ngành với lộ trình rõ ràng. Không bán khóa học và không thu phí.</p>
          </div>
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Khóa học miễn phí', allCourses.length],
            ['Chuyên ngành', new Set(allCourses.map((course) => course.topic)).size],
            ['Tổng bài học', totalLessons],
            ['Tiến độ tổng quát', `${overallPercent}%`],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl border border-white/[0.07] bg-[#0B0F19]/45 p-3">
              <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
              <div className="mt-1 text-xl font-bold text-slate-200">{value}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#111827]/55 p-3">
        <label className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm khóa học hoặc bài học..." className="h-10 w-full rounded-xl border border-white/[0.07] bg-[#090D16]/60 pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-400/30" />
        </label>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {courseTopics.map((item) => (
            <button key={item} type="button" onClick={() => setTopic(item)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium ${topic === item ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20' : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-300'}`}>{item}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((course) => {
          const lessons = getAllLessons(course)
          const percent = getPercent(course)
          const enrolled = progress[course.id]?.enrolled
          return (
            <article key={course.id} className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5 transition hover:-translate-y-1 hover:border-indigo-400/25">
              <CourseArtwork course={course} variant="card" />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/15 via-slate-950/30 to-slate-950/90" />
              <div className="relative z-10">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-500/[0.09] text-indigo-300"><GraduationCap size={20} /></div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/[0.08] px-2 py-1 text-[10px] font-bold text-emerald-300">Miễn phí</span>
                  <span className="rounded-full border border-white/[0.07] px-2 py-1 text-[10px] text-slate-500">{course.level}</span>
                </div>
              </div>
              <div className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-indigo-300">{course.topic}</div>
              <h2 className="mt-2 min-h-[48px] text-base font-semibold leading-6 text-slate-200">{course.title}</h2>
              <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-500">{course.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>{course.modules.length} chương</span>
                <span>·</span>
                <span>{lessons.length} bài học</span>
                <span className="inline-flex items-center gap-1"><Clock3 size={12} /> {course.duration}</span>
              </div>
              {enrolled && (
                <div className="mt-4">
                  <div className="flex justify-between text-[11px] text-slate-500"><span>Tiến độ</span><span>{percent}%</span></div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${percent}%` }} /></div>
                </div>
              )}
              <button type="button" onClick={() => openCourse(course)} className="mt-5 w-full rounded-xl border border-indigo-400/20 bg-indigo-500/[0.10] py-2.5 text-sm font-semibold text-indigo-200 hover:bg-indigo-500/20">
                {enrolled ? percent === 100 ? 'Xem lại khóa học' : 'Tiếp tục học' : 'Vào học miễn phí'}
              </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

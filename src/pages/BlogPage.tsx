import { useMemo, useState } from 'react'
import { ArrowLeft, Clock3, Search } from 'lucide-react'
import { blogPosts, blogTags, type BlogPost } from '../data/blogPosts'
import { MarkdownContent } from '../components/MarkdownContent'
import { readAdminBlogPosts } from '../services/adminService'

interface Props {
  selectedPostId: string | null
  onSelectPost: (post: BlogPost | null) => void
}

export function BlogPage({ selectedPostId, onSelectPost }: Props) {
  const [activeTag, setActiveTag] = useState<(typeof blogTags)[number]>('Tất cả')
  const [query, setQuery] = useState('')

  const allPosts = useMemo(() => [
    ...readAdminBlogPosts().filter((post) => post.published).map((post) => ({
      id: post.id,
      title: post.title,
      excerpt: post.excerpt,
      tag: post.tag,
      readTime: post.readTime,
      date: post.date,
      sections: post.sections,
    })),
    ...blogPosts,
  ], [])
  const selectedPost = allPosts.find((post) => post.id === selectedPostId) ?? null

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return allPosts.filter((post) => {
      const matchesTag = activeTag === 'Tất cả' || post.tag === activeTag
      const matchesSearch = !normalized ||
        post.title.toLowerCase().includes(normalized) ||
        post.excerpt.toLowerCase().includes(normalized) ||
        post.sections.some((section) =>
          section.heading.toLowerCase().includes(normalized) ||
          section.content.toLowerCase().includes(normalized),
        )
      return matchesTag && matchesSearch
    })
  }, [activeTag, query, allPosts])

  if (selectedPost) {
    return (
      <article className="mx-auto max-w-4xl space-y-5">
        <button
          type="button"
          onClick={() => onSelectPost(null)}
          className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs font-medium text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
        >
          <ArrowLeft size={14} /> Quay lại danh sách
        </button>

        <header className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-400/15 bg-indigo-500/[0.08] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-300">
              {selectedPost.tag}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500"><Clock3 size={12} /> {selectedPost.readTime}</span>
          </div>
          <h1 className="mt-4 max-w-3xl text-2xl font-bold leading-tight tracking-tight text-slate-100 md:text-3xl">
            {selectedPost.title}
          </h1>
          <MarkdownContent className="mt-3 max-w-3xl text-sm leading-6 text-slate-400" compact>{selectedPost.excerpt}</MarkdownContent>
        </header>

        <div className="rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-6 md:p-8">
          {selectedPost.sections.map((section) => (
            <section key={section.heading} className="mb-7 last:mb-0">
              <h2 className="text-lg font-semibold text-slate-200">{section.heading}</h2>
              <MarkdownContent className="mt-2 text-sm leading-7 text-slate-400">{section.content}</MarkdownContent>
            </section>
          ))}
        </div>
      </article>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">Blog / Mẹo học</h1>
        <p className="mt-1 text-sm text-slate-500">Ghi chú thực tế giúp luyện trí nhớ và tư duy hiệu quả hơn.</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#111827]/55 p-3 md:flex-row md:items-center">
        <label className="relative min-w-0 flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm bài viết..."
            className="h-10 w-full rounded-xl border border-white/[0.07] bg-[#090D16]/60 pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-400/30"
          />
        </label>
        <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {blogTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition ${activeTag === tag ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20' : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-300'}`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {filtered.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onSelectPost(post)}
              className="group text-left rounded-2xl border border-white/[0.07] bg-[#111827]/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/25 hover:shadow-xl hover:shadow-indigo-500/[0.06]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">{post.tag}</span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-600"><Clock3 size={12} /> {post.readTime}</span>
              </div>
              <h2 className="mt-4 text-base font-semibold leading-6 text-slate-200 transition group-hover:text-indigo-200">{post.title}</h2>
              <MarkdownContent className="mt-2 text-sm leading-6 text-slate-500" compact>{post.excerpt}</MarkdownContent>
              <div className="mt-4 text-xs text-slate-600">{post.date}</div>
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/[0.08] p-12 text-center text-sm text-slate-500">
          Không tìm thấy bài viết phù hợp.
        </div>
      )}
    </div>
  )
}

import {
  Atom,
  Brain,
  Grid3X3,
  ShieldAlert,
  ShieldCheck,
  Sigma,
  FlaskConical,
  Terminal,
  type LucideIcon,
} from 'lucide-react'
import type { Course } from '../../data/courses'

interface ArtworkConfig {
  gradient: string
  icon: LucideIcon
  iconClass: string
  gridClass: string
}

const artworkByTopic: Record<Course['topic'], ArtworkConfig> = {
  'Ethical Hacking': {
    gradient: 'from-emerald-950/95 via-teal-950/80 to-cyan-950/75',
    icon: ShieldAlert,
    iconClass: 'text-emerald-300',
    gridClass: 'course-grid-emerald',
  },
  Security: {
    gradient: 'from-indigo-950/95 via-blue-950/80 to-slate-950/85',
    icon: ShieldCheck,
    iconClass: 'text-indigo-300',
    gridClass: 'course-grid-indigo',
  },
  'Toán Học': {
    gradient: 'from-violet-950/95 via-rose-950/75 to-indigo-950/85',
    icon: Sigma,
    iconClass: 'text-violet-300',
    gridClass: 'course-grid-violet',
  },
  'Vật Lý': {
    gradient: 'from-amber-950/95 via-orange-950/78 to-slate-950/85',
    icon: Atom,
    iconClass: 'text-amber-300',
    gridClass: 'course-grid-amber',
  },
  'Hóa Học': {
    gradient: 'from-teal-950/95 via-emerald-950/78 to-slate-950/85',
    icon: FlaskConical,
    iconClass: 'text-teal-300',
    gridClass: 'course-grid-teal',
  },
  'Trí nhớ / Logic': {
    gradient: 'from-violet-950/95 via-indigo-950/80 to-slate-950/85',
    icon: Brain,
    iconClass: 'text-violet-300',
    gridClass: 'course-grid-violet',
  },
}

export function CourseArtwork({
  course,
  variant = 'card',
}: {
  course: Course
  variant?: 'card' | 'header'
}) {
  const config = artworkByTopic[course.topic] ?? artworkByTopic['Trí nhớ / Logic']
  const Icon = course.topic === 'Ethical Hacking' ? Terminal : config.icon
  const SecondaryIcon = course.topic === 'Trí nhớ / Logic' ? Grid3X3 : null

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-inherit bg-gradient-to-br ${config.gradient} ${config.gridClass}`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/55 via-slate-950/20 to-slate-950/10 dark:from-slate-950/70" />
      <Icon
        className={`absolute ${variant === 'header' ? '-right-10 -top-16 h-64 w-64' : '-right-7 -top-8 h-36 w-36'} ${config.iconClass} course-artwork-icon`}
        strokeWidth={0.75}
      />
      {SecondaryIcon && (
        <SecondaryIcon className="absolute bottom-[-28px] right-24 h-28 w-28 text-violet-300/10" strokeWidth={0.8} />
      )}
      <div className="absolute bottom-3 left-4 h-14 w-14 rounded-full border border-white/[0.06] opacity-30" />
    </div>
  )
}

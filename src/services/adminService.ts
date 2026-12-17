import type { ManagedAccount } from '../data/accounts'
import type { Course } from '../data/courses'

const ACCOUNT_OVERRIDES_KEY = 'brainlab-admin-account-overrides'
const ACCOUNT_REMOVED_KEY = 'brainlab-admin-removed-account-usernames'
const ACCOUNT_DISABLED_KEY = 'brainlab-admin-disabled-account-usernames'
const COURSE_SETTINGS_KEY = 'brainlab-admin-course-settings'

export interface CourseAdminSetting {
  courseId: string
  published: boolean
  featured: boolean
}

export interface AdminAnnouncement {
  id: string
  title: string
  message: string
  level: 'info' | 'success' | 'warning'
  createdAt: number
  audience: 'Tất cả' | 'Học viên' | 'Quản trị viên'
}

export interface AdminBlogPost {
  id: string
  title: string
  excerpt: string
  tag: 'Trí nhớ' | 'Toán' | 'Lý' | 'Hóa' | 'Tiếng Anh'
  readTime: string
  date: string
  sections: { heading: string; content: string }[]
  published: boolean
}

const ANNOUNCEMENT_KEY = 'brainlab-admin-announcements'
const ADMIN_BLOG_KEY = 'brainlab-admin-blog-posts'
const ADMIN_COURSE_KEY = 'brainlab-admin-custom-courses'

export function readManagedAccounts(): ManagedAccount[] {
  try {
    const overrides = JSON.parse(localStorage.getItem(ACCOUNT_OVERRIDES_KEY) ?? '[]') as ManagedAccount[]
    return Array.isArray(overrides) ? overrides : []
  } catch {
    return []
  }
}

export function saveManagedAccounts(accounts: ManagedAccount[]): void {
  localStorage.setItem(ACCOUNT_OVERRIDES_KEY, JSON.stringify(accounts))
}

export function readRemovedAccounts(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(ACCOUNT_REMOVED_KEY) ?? '[]')
    return Array.isArray(value) ? value.map(String) : []
  } catch {
    return []
  }
}

export function saveRemovedAccounts(usernames: string[]): void {
  localStorage.setItem(ACCOUNT_REMOVED_KEY, JSON.stringify([...new Set(usernames)]))
}

export function readDisabledAccounts(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(ACCOUNT_DISABLED_KEY) ?? '[]')
    return Array.isArray(value) ? value.map(String) : []
  } catch {
    return []
  }
}

export function saveDisabledAccounts(usernames: string[]): void {
  localStorage.setItem(ACCOUNT_DISABLED_KEY, JSON.stringify([...new Set(usernames)]))
}

export function readCourseSettings(): CourseAdminSetting[] {
  try {
    const value = JSON.parse(localStorage.getItem(COURSE_SETTINGS_KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function saveCourseSettings(settings: CourseAdminSetting[]): void {
  localStorage.setItem(COURSE_SETTINGS_KEY, JSON.stringify(settings))
}

export function readAnnouncements(): AdminAnnouncement[] {
  try {
    const value = JSON.parse(localStorage.getItem(ANNOUNCEMENT_KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function saveAnnouncements(items: AdminAnnouncement[]): void {
  localStorage.setItem(ANNOUNCEMENT_KEY, JSON.stringify(items))
}

export function readAdminBlogPosts(): AdminBlogPost[] {
  try {
    const value = JSON.parse(localStorage.getItem(ADMIN_BLOG_KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function saveAdminBlogPosts(items: AdminBlogPost[]): void {
  localStorage.setItem(ADMIN_BLOG_KEY, JSON.stringify(items))
}

export function readAdminCustomCourses(): Course[] {
  try {
    const value = JSON.parse(localStorage.getItem(ADMIN_COURSE_KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function saveAdminCustomCourses(items: Course[]): void {
  localStorage.setItem(ADMIN_COURSE_KEY, JSON.stringify(items))
}

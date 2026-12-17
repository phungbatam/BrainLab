import { useEffect, useMemo, useState } from 'react'
import { gameRegistry } from '../games/registry'
import type { GameDefinition, GameResultSummary } from './types'
import { AppShell } from '../components/layout/AppShell'
import type { NavigationView } from '../components/layout/Sidebar'
import { HomePage } from '../pages/HomePage'
import { GamesPage } from '../pages/GamesPage'
import { StatsPage } from '../pages/StatsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { AboutPage } from '../pages/AboutPage'
import { BlogPage } from '../pages/BlogPage'
import { blogPosts } from '../data/blogPosts'
import { AcademyPage } from '../pages/AcademyPage'
import { LoginPage } from '../pages/LoginPage'
import { useAuth } from '../context/AuthContext'
import { AdminPage } from '../pages/AdminPage'
import { NotificationsPage } from '../pages/NotificationsPage'

export function HubShell() {
  const { user } = useAuth()
  const [activeView, setActiveView] = useState<NavigationView>(() => {
    const hashView = window.location.hash.slice(1)
    const validViews: NavigationView[] = ['home', 'games', 'analytics', 'academy', 'blog', 'about', 'auth', 'settings', 'admin', 'notifications']
    const requested = validViews.includes(hashView as NavigationView) ? (hashView as NavigationView) : 'home'
    return requested === 'settings' && !user ? 'auth' : requested
  })
  const [activeGameId, setActiveGameId] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<GameResultSummary | null>(null)
  const [sessionSeconds, setSessionSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const [previewed, setPreviewed] = useState<string | null>(null)
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [academyCourseTitle, setAcademyCourseTitle] = useState<string | null>(null)
  const [theme, setTheme] = useState<'dark' | 'light'>(
    () => (localStorage.getItem('brainlab-theme') as 'dark' | 'light') || 'dark',
  )
  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorage.getItem('brainlab-sound') !== 'off',
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('brainlab-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('brainlab-sound', soundEnabled ? 'on' : 'off')
  }, [soundEnabled])

  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => setSessionSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(id)
  }, [timerRunning])

  useEffect(() => {
    const syncFromHash = () => {
      const hashView = window.location.hash.slice(1)
      const validViews: NavigationView[] = ['home', 'games', 'analytics', 'academy', 'blog', 'about', 'auth', 'settings', 'admin', 'notifications']
      if (validViews.includes(hashView as NavigationView)) {
        const nextView = hashView === 'settings' && !user ? 'auth' : (hashView as NavigationView)
        if (nextView === 'admin' && user?.role !== 'Quản trị viên') {
          setActiveView('auth')
          window.history.replaceState(null, '', '#auth')
          return
        }
        setActiveView(nextView)
        setActiveGameId(null)
        setSelectedPostId(null)
        setAcademyCourseTitle(null)
      }
    }
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [user])

  const activeGame = useMemo(
    () => gameRegistry.find((game) => game.id === activeGameId),
    [activeGameId],
  )

  const openGame = (id: string) => {
    const game = gameRegistry.find((entry) => entry.id === id)
    if (!game || game.status !== 'available') return
    setActiveGameId(id)
    setSessionSeconds(0)
    setTimerRunning(true)
    setLastResult(null)
  }

  const navigate = (view: NavigationView) => {
    if (view === 'admin' && user?.role !== 'Quản trị viên') {
      setActiveView('auth')
      window.history.replaceState(null, '', '#auth')
      return
    }
    if (view === 'settings' && !user) {
      setActiveView('auth')
      window.history.replaceState(null, '', '#auth')
      return
    }
    setActiveView(view)
    setActiveGameId(null)
    setTimerRunning(false)
    setSelectedPostId(null)
    window.history.replaceState(null, '', `#${view}`)
  }

  const backToGames = () => navigate('games')

  const breadcrumbs =
    activeGame
      ? ['Kho trò chơi', activeGame.name]
      : activeView === 'home'
        ? ['Trang chủ']
        : activeView === 'games'
          ? ['Kho trò chơi']
          : activeView === 'analytics'
            ? ['Lịch sử & Thống kê']
            : activeView === 'blog'
              ? selectedPostId
                ? ['Blog / Mẹo học', blogPosts.find((post) => post.id === selectedPostId)?.title ?? 'Bài viết']
                : ['Blog / Mẹo học']
              : activeView === 'about'
                  ? ['Giới thiệu']
                  : activeView === 'academy'
                    ? academyCourseTitle
                      ? ['Academy', academyCourseTitle]
                      : ['Academy']
                    : activeView === 'auth'
                      ? ['Tài khoản']
                      : activeView === 'admin'
                        ? ['Quản trị hệ thống']
                        : activeView === 'notifications'
                          ? ['Thông báo']
                          : ['Cài đặt']

  const resetData = () => {
    localStorage.removeItem('rubik-memory-history-v1')
    localStorage.removeItem('brainlab-theme')
    localStorage.removeItem('brainlab-sound')
    setTheme('dark')
    setSoundEnabled(true)
  }

  const ActiveComponent = activeGame?.Component

  return (
    <AppShell
      activeView={activeGame ? 'games' : activeView}
      onNavigate={navigate}
      breadcrumbs={breadcrumbs}
      onBackToGames={backToGames}
      inGame={Boolean(activeGame)}
      sessionSeconds={sessionSeconds}
      lastPercent={lastResult?.percent ?? null}
      theme={theme}
      onToggleTheme={() => setTheme((value) => value === 'dark' ? 'light' : 'dark')}
      onOpenAuth={() => navigate('auth')}
      onOpenNotifications={() => navigate('notifications')}
    >
      {activeGame && ActiveComponent ? (
        <ActiveComponent onReportResult={(summary) => setLastResult(summary)} />
      ) : activeView === 'home' ? (
        <HomePage
          onOpenGame={openGame}
          onNavigateGames={() => navigate('games')}
          previewed={previewed}
          onPreview={(id) => setPreviewed((current) => current === id ? null : id)}
        />
      ) : activeView === 'games' ? (
        <GamesPage onOpenGame={openGame} />
      ) : activeView === 'analytics' ? (
        <StatsPage />
      ) : activeView === 'blog' ? (
        <BlogPage
          selectedPostId={selectedPostId}
          onSelectPost={(post) => setSelectedPostId(post?.id ?? null)}
        />
      ) : activeView === 'about' ? (
        <AboutPage />
      ) : activeView === 'academy' ? (
        <AcademyPage onWorkspaceChange={setAcademyCourseTitle} />
      ) : activeView === 'auth' ? (
        <LoginPage />
      ) : activeView === 'settings' ? (
        <SettingsPage
          theme={theme}
          soundEnabled={soundEnabled}
          onThemeChange={setTheme}
          onSoundChange={setSoundEnabled}
          onResetData={resetData}
        />
      ) : activeView === 'admin' ? (
        <AdminPage />
      ) : activeView === 'notifications' ? (
        <NotificationsPage />
      ) : (
        <HomePage
          onOpenGame={openGame}
          onNavigateGames={() => navigate('games')}
          previewed={previewed}
          onPreview={(id) => setPreviewed((current) => current === id ? null : id)}
        />
      )}
    </AppShell>
  )
}

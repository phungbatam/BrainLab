import { useState, type ReactNode } from 'react'
import { Sidebar, type NavigationView } from './Sidebar'
import { Topbar } from './Topbar'

interface Props {
  children: ReactNode
  activeView: NavigationView
  onNavigate: (view: NavigationView) => void
  breadcrumbs: string[]
  onBackToGames: () => void
  inGame: boolean
  sessionSeconds: number
  lastPercent: number | null
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  onOpenAuth: () => void
  onOpenNotifications: () => void
}

export function AppShell(props: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = (view: NavigationView) => {
    props.onNavigate(view)
    setMobileOpen(false)
  }

  return (
    <div className={`min-h-screen ${props.theme === 'light' ? 'theme-light' : ''}`}>
      <Sidebar
        activeView={props.activeView}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onNavigate={navigate}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={`transition-[margin] ${collapsed ? 'lg:ml-[76px]' : 'lg:ml-[240px]'}`}>
        <Topbar
          breadcrumbs={props.breadcrumbs}
          onMenu={() => setMobileOpen(true)}
          onBackToGames={props.onBackToGames}
          inGame={props.inGame}
          sessionSeconds={props.sessionSeconds}
          lastPercent={props.lastPercent}
          theme={props.theme}
          onToggleTheme={props.onToggleTheme}
          onOpenAuth={props.onOpenAuth}
          onOpenNotifications={props.onOpenNotifications}
        />
        <main className="mx-auto w-full max-w-[1500px] px-4 py-5 lg:px-6 lg:py-7">{props.children}</main>
      </div>
    </div>
  )
}

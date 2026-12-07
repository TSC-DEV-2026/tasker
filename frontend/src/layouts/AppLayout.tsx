import { useEffect, useRef, useState } from 'react'
import { Bell, FolderKanban, KeyRound, LayoutDashboard, LogOut, Users } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

import { ChangePasswordModal } from '../components/ChangePasswordModal'
import { NotificationSoundPicker } from '../components/NotificationSoundPicker'
import { useAuth } from '../contexts/AuthContext'
import { useNotifications } from '../contexts/NotificationsContext'
import { homePath, roleLabel } from '../utils/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  badge?: number
}

function pageTitleFor(pathname: string) {
  if (pathname.startsWith('/dashboard')) return 'Dashboard'
  if (pathname.startsWith('/users')) return 'Usuários'
  if (pathname.startsWith('/projects/')) return null
  return 'Projetos'
}

const headerButtonClass = 'h-8 gap-2 px-3 py-0 text-sm'

function navClass({ isActive }: { isActive: boolean }) {
  return cn(
    'inline-flex items-center gap-2 text-sm',
    isActive ? 'font-medium text-foreground' : 'text-muted-foreground',
  )
}

export function AppLayout() {
  const { user, logout, logoutAll } = useAuth()
  const { unreadProjectCount } = useNotifications()
  const location = useLocation()
  const navigate = useNavigate()
  const [changingPassword, setChangingPassword] = useState(false)
  const [soundOpen, setSoundOpen] = useState(false)
  const soundRoot = useRef<HTMLDivElement>(null)
  const pageTitle = pageTitleFor(location.pathname)

  const items: NavItem[] = [
    { to: homePath(user?.role), label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'Projetos', icon: FolderKanban, badge: unreadProjectCount },
    ...(user?.role === 'ADMIN' ? [{ to: '/users', label: 'Usuários', icon: Users }] : []),
  ]

  useEffect(() => {
    setSoundOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!soundOpen) return
    function onPointer(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (soundRoot.current?.contains(target)) return
      if (target instanceof Element && target.closest('[data-slot="select-content"]')) return
      setSoundOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setSoundOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [soundOpen])

  async function sair() {
    await logout()
    navigate('/login', { replace: true })
  }

  async function sairTodos() {
    await logoutAll()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-main flex min-h-svh flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <span className="font-semibold">Tasker</span>
          {items.map((item) => {
            const Icon = item.icon
            return (
              <NavLink key={item.label} to={item.to} className={navClass}>
                <Icon className="h-4 w-4" />
                {item.label}
                {item.badge && item.badge > 0 ? (
                  <Badge className="h-[1.15rem] min-w-[1.15rem] rounded-full bg-destructive px-[0.35rem] text-[0.68rem] font-bold text-white">
                    {item.badge > 9 ? '9+' : item.badge}
                  </Badge>
                ) : null}
              </NavLink>
            )
          })}
          <div className="ml-auto flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted-foreground">
              {user?.name}
              {user ? ` · ${roleLabel(user.role)}` : ''}
            </span>
            <div className="relative" ref={soundRoot}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={soundOpen}
                aria-label="Som de notificação"
                className={headerButtonClass}
                onClick={() => setSoundOpen((open) => !open)}
              >
                <Bell className="size-4" />
              </Button>
              {soundOpen ? (
                <div className="absolute right-0 z-30 mt-2 w-64 rounded-lg border border-border bg-card p-3 shadow-lg">
                  <NotificationSoundPicker />
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-1"
              onClick={() => setChangingPassword(true)}
            >
              <KeyRound className="h-4 w-4" />
              Senha
            </button>
            <Button type="button" variant="ghost" size="sm" className={headerButtonClass} onClick={() => void sair()}>
              <LogOut className="size-4" />
              Sair
            </Button>
            <Button type="button" variant="ghost" size="sm" className={headerButtonClass} onClick={() => void sairTodos()}>
              Sair de todos
            </Button>
          </div>
        </div>
      </header>
      <main className="app-content mx-auto box-border min-h-0 w-full max-w-6xl flex-1 px-4 py-6">
        {pageTitle ? <h1 className="mb-4 text-xl font-semibold">{pageTitle}</h1> : null}
        <Outlet />
      </main>

      <ChangePasswordModal
        open={changingPassword}
        onClose={() => setChangingPassword(false)}
        onChanged={async () => {
          setChangingPassword(false)
          await logout()
          navigate('/login', { replace: true })
        }}
      />
    </div>
  )
}

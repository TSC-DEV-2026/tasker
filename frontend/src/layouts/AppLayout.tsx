import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  X,
} from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

import { ChangePasswordModal } from '../components/ChangePasswordModal'
import { NotificationSoundPicker } from '../components/NotificationSoundPicker'
import { useAuth } from '../contexts/AuthContext'
import { useNotifications } from '../contexts/NotificationsContext'
import { homePath, initials, roleLabel } from '../utils/format'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'workhub.sidebar'

type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  badge?: number
}

type Indicator = { x: number; y: number; h: number; flush: boolean; anchor: 'center' | 'link' }

function isActive(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`)
}

function readCollapsed() {
  return window.localStorage.getItem(STORAGE_KEY) === 'collapsed'
}

function useActiveIndicator(pathname: string, collapsed: boolean, itemCount: number) {
  const navRef = useRef<HTMLElement>(null)
  const collapsedRef = useRef(collapsed)
  const [indicator, setIndicator] = useState<Indicator | null>(null)
  const [animate, setAnimate] = useState(false)

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const sidebarChanged = collapsedRef.current !== collapsed
    collapsedRef.current = collapsed
    if (sidebarChanged) setAnimate(false)

    const measure = () => {
      const link = nav.querySelector<HTMLElement>('[data-active="true"]')
      if (!link) {
        setIndicator(null)
        return
      }
      const first = nav.querySelector<HTMLElement>('.app-nav-link')
      const desktop = window.matchMedia('(min-width: 768px)').matches
      const aside = nav.closest<HTMLElement>('.app-sidebar')
      const collapsedNow = aside?.dataset.collapsed === 'true'
      setIndicator({
        x: link.offsetLeft,
        y: link.offsetTop,
        h: link.offsetHeight,
        flush: desktop && first === link,
        anchor: desktop && collapsedNow ? 'center' : 'link',
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    const aside = nav.closest<HTMLElement>('.app-sidebar')
    if (aside) observer.observe(aside)
    const desktopQuery = window.matchMedia('(min-width: 768px)')
    desktopQuery.addEventListener('change', measure)
    const frame = sidebarChanged ? window.requestAnimationFrame(() => setAnimate(true)) : 0
    return () => {
      observer.disconnect()
      desktopQuery.removeEventListener('change', measure)
      window.cancelAnimationFrame(frame)
    }
  }, [pathname, collapsed, itemCount])

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return { navRef, indicator, animate }
}

function pageTitleFor(pathname: string) {
  if (pathname.startsWith('/dashboard')) return 'Dashboard'
  if (pathname.startsWith('/users')) return 'Usuários'
  if (pathname.startsWith('/projects/')) return 'Projeto'
  return 'Projetos'
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const { unreadProjectCount } = useNotifications()
  const location = useLocation()
  const [changingPassword, setChangingPassword] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const menuRoot = useRef<HTMLDivElement>(null)

  const items: NavItem[] = [
    ...(user?.role === 'ADMIN'
      ? [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }]
      : []),
    { to: '/projects', label: 'Projetos', icon: FolderKanban, badge: unreadProjectCount },
    ...(user?.role === 'ADMIN' ? [{ to: '/users', label: 'Usuários', icon: Users }] : []),
  ]
  const { navRef, indicator, animate } = useActiveIndicator(location.pathname, collapsed, items.length)

  useEffect(() => {
    setSidebarOpen(false)
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    function onPointer(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (menuRoot.current?.contains(target)) return
      if (target instanceof Element && target.closest('[data-slot="select-content"]')) return
      setMenuOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  function toggleSidebar() {
    setCollapsed((current) => {
      const next = !current
      window.localStorage.setItem(STORAGE_KEY, next ? 'collapsed' : 'open')
      return next
    })
  }

  const pageTitle = pageTitleFor(location.pathname)

  return (
    <div
      className="app-frame min-h-svh"
      data-collapsed={collapsed ? 'true' : 'false'}
      data-sidebar-open={sidebarOpen ? 'true' : 'false'}
    >
      <button
        type="button"
        className="app-sidebar-backdrop"
        aria-label="Fechar menu"
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={() => setSidebarOpen(false)}
      />
      <aside className="app-sidebar" data-collapsed={collapsed ? 'true' : 'false'} aria-label="Navegação principal">
        <div className="app-sidebar-scroll">
          <div className="app-brand">
            <Link to={homePath(user?.role)} className="app-brand-name">
              Work<span className="app-brand-point">Hub</span>
            </Link>
            <button
              type="button"
              className="app-collapse"
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
              onClick={toggleSidebar}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-[18px] w-[18px]" strokeWidth={1.75} />
              ) : (
                <PanelLeftClose className="h-[18px] w-[18px]" strokeWidth={1.75} />
              )}
            </button>
          </div>
          <nav className="app-nav" aria-label="Menu principal" ref={navRef}>
            {indicator ? (
              <span
                className="app-nav-active"
                data-animate={animate ? 'true' : 'false'}
                data-flush={indicator.flush ? 'true' : 'false'}
                aria-hidden="true"
                style={{
                  top: indicator.y,
                  height: indicator.h,
                  right: 0,
                  left: indicator.anchor === 'center' ? 'calc(50% - 22px)' : indicator.x,
                }}
              />
            ) : null}
            {items.map((item) => {
              const active = isActive(location.pathname, item.to)
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="app-nav-link"
                  data-active={active ? 'true' : 'false'}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="app-nav-icon" strokeWidth={1.75} aria-hidden />
                  <span className="app-nav-label">{item.label}</span>
                  {item.badge && item.badge > 0 ? (
                    <Badge className="app-nav-badge h-[1.15rem] min-w-[1.15rem] rounded-full bg-destructive px-[0.35rem] text-[0.68rem] font-extrabold text-white">
                      {item.badge > 9 ? '9+' : item.badge}
                    </Badge>
                  ) : null}
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>

      <div className="app-main flex min-h-svh min-w-0 flex-col bg-background">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-white px-4 md:min-h-20 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-[10px] text-foreground hover:bg-muted md:hidden"
              aria-label={sidebarOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              {sidebarOpen ? <X className="size-5" strokeWidth={1.75} /> : <Menu className="size-5" strokeWidth={1.75} />}
            </button>
            <h1 className="truncate text-[22px] font-bold tracking-tight text-foreground sm:text-2xl">{pageTitle}</h1>
          </div>
          <div className="relative" ref={menuRoot}>
            <button
              type="button"
              className={cn(
                'inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-white py-1 pr-2 pl-1 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none sm:pr-3',
                menuOpen && 'profile-trigger-open',
              )}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials(user?.name ?? '')}
              </span>
              <span className="hidden max-w-[180px] truncate text-[13px] font-medium text-foreground sm:block">
                {user?.name}
              </span>
              <ChevronDown className="profile-chevron size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden />
            </button>
            {menuOpen ? (
              <div
                id={menuId}
                role="menu"
                aria-label="Conta"
                data-state="open"
                className="profile-menu absolute right-0 z-30 mt-2 w-[280px] max-w-[calc(100vw-2rem)] origin-top-right rounded-[14px] border border-border bg-white p-1.5 shadow-[0_12px_28px_rgb(15_23_42/0.09),0_22px_48px_rgb(15_23_42/0.06)]"
              >
                <div className="flex items-center gap-3 px-2.5 py-2">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {initials(user?.name ?? '')}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">{user?.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {user?.username} · {roleLabel(user?.role ?? '')}
                    </span>
                  </span>
                </div>
                <div className="mx-2 my-1 h-px bg-border" />
                <div className="px-2.5 py-2">
                  <NotificationSoundPicker />
                </div>
                <div className="mx-2 my-1 h-px bg-border" />
                <button
                  type="button"
                  role="menuitem"
                  className="profile-item flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-[13px]"
                  onClick={() => {
                    setMenuOpen(false)
                    setChangingPassword(true)
                  }}
                >
                  <KeyRound className="size-[17px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  {user?.role === 'ADMIN' ? 'Minha conta' : 'Alterar senha'}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="profile-item profile-item-danger flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-[13px]"
                  onClick={() => void logout()}
                >
                  <LogOut className="size-[17px] shrink-0" strokeWidth={1.75} />
                  Sair
                </button>
              </div>
            ) : null}
          </div>
        </header>
        <main className="app-content box-border min-h-0 w-full flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>

      <ChangePasswordModal
        open={changingPassword}
        onClose={() => setChangingPassword(false)}
        userId={user?.id}
        currentUsername={user?.username}
        canEditUsername={user?.role === 'ADMIN'}
        onChanged={async () => {
          setChangingPassword(false)
          await logout()
        }}
      />
    </div>
  )
}

import * as React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { AdminSidebar } from './admin-sidebar'
import { AdminHeader } from './admin-header'
import { useAuth } from '@/contexts/auth-context'
import { PageSkeleton } from '@/components/ui/skeleton'

const SIDEBAR_COLLAPSED_KEY = 'shabnam-admin-sidebar-collapsed'

export function AdminLayout() {
  const { user, loading } = useAuth()
  const shellRef = React.useRef<HTMLDivElement>(null)
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const sidebarAnimTimer = React.useRef<number | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(() => {
    if (typeof window === 'undefined') return false
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1'
  })

  const setCollapsed = React.useCallback((value: boolean) => {
    const shell = shellRef.current
    shell?.setAttribute('data-sidebar-animating', 'true')
    setSidebarCollapsed(value)
    window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, value ? '1' : '0')
    if (sidebarAnimTimer.current != null) window.clearTimeout(sidebarAnimTimer.current)
    sidebarAnimTimer.current = window.setTimeout(() => {
      shellRef.current?.removeAttribute('data-sidebar-animating')
      sidebarAnimTimer.current = null
    }, 320)
  }, [])

  React.useEffect(() => {
    return () => {
      if (sidebarAnimTimer.current != null) window.clearTimeout(sidebarAnimTimer.current)
    }
  }, [])

  if (!loading && !user) {
    return <Navigate to="/admin/login" replace />
  }

  // Keep the same shell geometry while auth resolves so refresh does not jerk.
  return (
    <div
      ref={shellRef}
      data-admin-site
      className="flex h-[100dvh] w-full overflow-hidden border-0 bg-neutral-200 sm:border-2 sm:border-neutral-400"
    >
      {user ? (
        <AdminSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          collapsed={sidebarCollapsed}
          onCollapsedChange={setCollapsed}
        />
      ) : (
        <aside className="hidden w-52 shrink-0 bg-neutral-200 lg:block" aria-hidden />
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white transition-[border-radius] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] lg:rounded-l-[22px]">
        {user ? (
          <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        ) : (
          <header
            className="sticky top-0 z-30 h-16 shrink-0 border-b border-black/10 bg-white"
            aria-hidden
          />
        )}
        <main className="no-scrollbar min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-white p-3 sm:p-4 lg:p-6">
          {loading || !user ? <PageSkeleton /> : <Outlet />}
        </main>
      </div>
    </div>
  )
}

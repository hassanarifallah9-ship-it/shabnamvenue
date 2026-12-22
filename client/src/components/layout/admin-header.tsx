import { Link, useLocation } from 'react-router-dom'
import { LogOut, Menu, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dropdown, DropdownItem } from '@/components/ui/dropdown'
import { useAuth } from '@/contexts/auth-context'
import { adminNav } from './admin-nav'

interface AdminHeaderProps {
  onMenuClick: () => void
}

function useBreadcrumbs() {
  const location = useLocation()
  const segments = location.pathname.split('/').filter(Boolean)

  const crumbs = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/')
    let navMatch: { label: string } | undefined
    for (const n of adminNav) {
      if (n.kind === 'link' && n.href === href) {
        navMatch = n
        break
      }
      if (n.kind === 'group') {
        const child = n.children.find((c) => c.href === href)
        if (child) {
          navMatch = child
          break
        }
      }
    }
    const label =
      navMatch?.label ??
      (segment === 'admin' ? 'Admin' : segment.charAt(0).toUpperCase() + segment.slice(1))
    return { href, label }
  })

  return crumbs
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const { user, logout } = useAuth()
  const crumbs = useBreadcrumbs()

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-black/10 bg-white/95 px-3 backdrop-blur sm:h-16 sm:px-4 lg:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 text-black lg:hidden"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <p className="truncate text-sm font-semibold text-black sm:hidden">
          {crumbs[crumbs.length - 1]?.label ?? 'Admin'}
        </p>

        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
          {crumbs.map((crumb, i) => (
            <span key={crumb.href} className="flex items-center gap-2">
              {i > 0 && <span className="text-neutral-400">/</span>}
              {i === crumbs.length - 1 ? (
                <span className="font-semibold text-black">{crumb.label}</span>
              ) : (
                <Link to={crumb.href} className="text-neutral-500 hover:text-black">
                  {crumb.label}
                </Link>
              )}
            </span>
          ))}
        </nav>
      </div>

      <Dropdown
        trigger={
          <button
            type="button"
            className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-2.5 py-1 text-sm hover:bg-neutral-50"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white">
              <User className="h-3.5 w-3.5" />
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold text-black">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="block text-[11px] text-neutral-500">{user?.roles[0]}</span>
            </span>
          </button>
        }
      >
        <DropdownItem onClick={() => void logout()}>
          <LogOut className="h-4 w-4" />
          Sign out
        </DropdownItem>
      </Dropdown>
    </header>
  )
}

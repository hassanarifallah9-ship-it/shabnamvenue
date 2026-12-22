import * as React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'
import {
  adminNav,
  navGroupContainsPath,
  type AdminNavEntry,
  type NavGroupItem,
  type NavLinkItem,
} from './admin-nav'
import { Button } from '@/components/ui/button'

/** pl-2 (8px) + half of 32px icon ≈ spine through main circles */
const SPINE_LEFT = 'left-[23px]' as const

interface AdminSidebarProps {
  open: boolean
  onClose: () => void
  collapsed: boolean
  onCollapsedChange: (value: boolean) => void
}

function canSeeLink(
  item: NavLinkItem,
  hasPermission: (code: string) => boolean
): boolean {
  return !item.permission || hasPermission(item.permission)
}

function filterNav(
  entries: AdminNavEntry[],
  hasPermission: (code: string) => boolean
): AdminNavEntry[] {
  return entries
    .map((entry) => {
      if (entry.kind === 'link') {
        return canSeeLink(entry, hasPermission) ? entry : null
      }
      const children = entry.children.filter((c) => canSeeLink(c, hasPermission))
      if (children.length === 0) return null
      return { ...entry, children }
    })
    .filter(Boolean) as AdminNavEntry[]
}

function ActiveTabCorners() {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute -top-3.5 right-0 hidden h-3.5 w-3.5 rounded-br-2xl bg-transparent shadow-[5px_5px_0_0_#ffffff] lg:block"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-3.5 right-0 hidden h-3.5 w-3.5 rounded-tr-2xl bg-transparent shadow-[5px_-5px_0_0_#ffffff] lg:block"
      />
    </>
  )
}

function TimelineSpine({
  showTop,
  showBottom,
}: {
  showTop: boolean
  showBottom: boolean
}) {
  return (
    <>
      {showTop ? (
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute z-0 top-0 h-1/2 w-px bg-neutral-400',
            SPINE_LEFT
          )}
        />
      ) : null}
      {showBottom ? (
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute z-0 bottom-0 h-1/2 w-px bg-neutral-400',
            SPINE_LEFT
          )}
        />
      ) : null}
    </>
  )
}

export function AdminSidebar({
  open,
  onClose,
  collapsed,
  onCollapsedChange,
}: AdminSidebarProps) {
  const { hasPermission, logout } = useAuth()
  const location = useLocation()
  const items = React.useMemo(
    () => filterNav(adminNav, hasPermission),
    [hasPermission]
  )

  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const entry of adminNav) {
      if (entry.kind === 'group' && navGroupContainsPath(entry, location.pathname)) {
        initial[entry.id] = true
      }
    }
    return initial
  })
  const navRef = React.useRef<HTMLElement>(null)

  React.useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev }
      for (const entry of items) {
        if (entry.kind === 'group' && navGroupContainsPath(entry, location.pathname)) {
          next[entry.id] = true
        }
      }
      return next
    })
  }, [location.pathname, items])

  const scrollActiveNavItem = React.useCallback(() => {
    const nav = navRef.current
    if (!nav) return
    const active = nav.querySelector<HTMLElement>('[aria-current="page"]')
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  }, [])

  React.useEffect(() => {
    // Submenus for Accounts / Staff mount in the same tick as route change — defer scroll slightly.
    const id = window.setTimeout(() => scrollActiveNavItem(), 80)
    return () => window.clearTimeout(id)
  }, [location.pathname, scrollActiveNavItem])

  const toggleCollapse = () => {
    onCollapsedChange(!collapsed)
  }

  const renderMainLink = (item: NavLinkItem) => {
    const Icon = item.icon

    return (
      <NavLink
        to={item.href}
        end={item.href === '/admin' || item.href === '/admin/staff'}
        onClick={onClose}
        aria-label={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          cn(
            'group relative z-[1] flex items-center overflow-hidden text-xs',
            collapsed
              ? 'mx-auto h-10 w-10 justify-center rounded-full'
              : 'gap-3 rounded-l-full py-3.5 pl-2 pr-3',
            isActive
              ? 'my-0.5 cursor-pointer bg-white font-bold text-black'
              : 'my-0.5 cursor-pointer font-semibold text-neutral-900 hover:bg-white/40 hover:text-black',
            !collapsed && (isActive ? 'mr-0' : 'mr-3 rounded-r-full'),
            collapsed && 'rounded-full'
          )
        }
      >
        {({ isActive }) => (
          <>
            {!collapsed && isActive ? <ActiveTabCorners /> : null}
            <span
              className={cn(
                'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors',
                isActive
                  ? 'border-black bg-black text-white'
                  : 'border-neutral-500 bg-neutral-200 text-neutral-900 group-hover:border-black group-hover:text-black'
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            {!collapsed ? <span className="truncate">{item.label}</span> : null}
          </>
        )}
      </NavLink>
    )
  }

  const renderBulletLink = (item: NavLinkItem) => (
    <NavLink
      to={item.href}
      end={item.href === '/admin/staff'}
      onClick={() => {
        onClose()
        window.setTimeout(() => scrollActiveNavItem(), 120)
      }}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-2.5 rounded-l-full py-2.5 pr-3 pl-[2.65rem] text-xs transition-colors',
          isActive
            ? 'z-[1] my-0.5 cursor-pointer bg-white font-bold text-black'
            : 'my-0.5 mr-3 cursor-pointer rounded-r-full font-medium text-neutral-800 hover:bg-white/40 hover:text-black'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive ? <ActiveTabCorners /> : null}
          <span
            className={cn(
              'relative z-10 h-2 w-2 shrink-0 rounded-full',
              isActive ? 'bg-black' : 'bg-neutral-500 group-hover:bg-neutral-800'
            )}
          />
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  )

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex min-h-0 shrink-0 flex-col overflow-hidden bg-neutral-200 text-black',
          'transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] lg:static lg:translate-x-0',
          collapsed ? 'w-16' : 'w-60 max-lg:w-60',
          'max-lg:transition-[transform,width] max-lg:duration-300 max-lg:ease-[cubic-bezier(0.4,0,0.2,1)]',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b border-neutral-300/60',
            collapsed ? 'justify-center px-0' : 'justify-between gap-2 px-3'
          )}
        >
          <div className={cn('flex min-w-0 items-center', collapsed ? 'justify-center' : 'gap-2')}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hidden h-9 w-9 shrink-0 text-black hover:bg-neutral-300 lg:inline-flex"
              onClick={toggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </Button>
            {!collapsed ? (
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black text-sm font-bold text-white">
                  S
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold uppercase tracking-[0.16em] text-black">
                    Shabnam
                  </p>
                  <p className="text-[11px] font-semibold text-neutral-700">Admin</p>
                </div>
              </div>
            ) : null}
          </div>
          {!collapsed ? (
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 text-black hover:bg-neutral-300 lg:hidden"
              onClick={onClose}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </Button>
          ) : null}
        </div>

        <nav
          ref={navRef}
          className={cn(
            'no-scrollbar relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pb-6 pt-2',
            collapsed ? 'px-0' : 'pl-3 pr-0'
          )}
        >
          {items.map((entry, index) => {
            const isFirst = index === 0
            const isLast = index === items.length - 1

            if (entry.kind === 'link') {
              return (
                <div key={entry.href} className="relative py-0.5">
                  {!collapsed ? (
                    <TimelineSpine showTop={!isFirst} showBottom={!isLast} />
                  ) : null}
                  {renderMainLink(entry)}
                </div>
              )
            }

            const group = entry as NavGroupItem
            const Icon = group.icon
            const groupActive = navGroupContainsPath(group, location.pathname)
            /** Open when on a child route (so active bullet exists) or user expanded manually */
            const submenuOpen =
              !collapsed && (groupActive || Boolean(openGroups[group.id]))
            const parentTabActive = groupActive && !submenuOpen && !collapsed

            return (
              <div key={group.id} data-nav-group={group.id} className="relative py-0.5">
                {!collapsed ? (
                  <TimelineSpine showTop={!isFirst} showBottom={!isLast} />
                ) : null}

                <button
                  type="button"
                  aria-expanded={submenuOpen}
                  aria-label={group.label}
                  onClick={(e) => {
                    if (collapsed) {
                      onCollapsedChange(false)
                      setOpenGroups((g) => ({ ...g, [group.id]: true }))
                      const row = (e.currentTarget as HTMLElement).closest('[data-nav-group]')
                      window.setTimeout(() => {
                        row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
                      }, 320)
                      return
                    }
                    if (groupActive) {
                      scrollActiveNavItem()
                      return
                    }
                    const willOpen = !submenuOpen
                    setOpenGroups((g) => ({ ...g, [group.id]: willOpen }))
                    if (willOpen) {
                      const row = (e.currentTarget as HTMLElement).closest('[data-nav-group]')
                      window.setTimeout(() => {
                        row?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
                      }, 120)
                    }
                  }}
                  className={cn(
                    'relative z-[1] flex min-w-0 cursor-pointer items-center overflow-hidden text-left text-xs',
                    collapsed
                      ? 'mx-auto my-0.5 h-10 w-10 justify-center rounded-full font-semibold text-neutral-900'
                      : 'w-full gap-3 rounded-l-full py-3.5 pl-2',
                    collapsed && groupActive && 'bg-white font-bold text-black',
                    collapsed && !groupActive && 'hover:bg-white/40',
                    !collapsed &&
                      (parentTabActive
                        ? 'my-0.5 bg-white pr-3 font-bold text-black hover:bg-white'
                        : submenuOpen
                          ? 'my-0.5 pr-4 font-semibold text-neutral-900 hover:bg-white/40'
                          : 'my-0.5 mr-3 rounded-r-full pr-3 font-semibold text-neutral-900 hover:bg-white/40 hover:text-black')
                  )}
                >
                  {parentTabActive ? <ActiveTabCorners /> : null}
                  <span
                    className={cn(
                      'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors',
                      groupActive
                        ? 'border-black bg-black text-white'
                        : 'border-neutral-500 bg-neutral-200 text-neutral-900 hover:border-black hover:text-black'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {!collapsed ? (
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-left">{group.label}</span>
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          'pointer-events-none h-4 w-4 shrink-0 text-neutral-800 transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
                          submenuOpen && 'rotate-180'
                        )}
                      />
                    </span>
                  ) : null}
                </button>

                {submenuOpen ? (
                  <ul
                    className="relative m-0 list-none space-y-0.5 pb-0.5 pt-0.5"
                    aria-label={`${group.label} submenu`}
                  >
                    {group.children.map((child) => (
                      <li key={child.href} className="relative">
                        <span
                          aria-hidden
                          className={cn(
                            'pointer-events-none absolute top-1/2 z-0 h-px w-5 -translate-y-1/2 bg-neutral-400',
                            SPINE_LEFT
                          )}
                        />
                        {renderBulletLink(child)}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )
          })}
        </nav>

        <div
          className={cn(
            'flex shrink-0 items-center border-t border-neutral-300',
            collapsed ? 'justify-center py-3' : 'p-3'
          )}
        >
          <button
            type="button"
            onClick={() => void logout()}
            aria-label="Sign out"
            className={cn(
              'flex cursor-pointer items-center overflow-hidden text-xs font-semibold text-neutral-900 hover:bg-white/40 hover:text-black',
              collapsed
                ? 'h-10 w-10 justify-center rounded-full'
                : 'w-full gap-3 rounded-lg px-2 py-2'
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-500">
              <LogOut className="h-3.5 w-3.5" />
            </span>
            {!collapsed ? <span>Sign out</span> : null}
          </button>
        </div>
      </aside>
    </>
  )
}
import {
  LayoutDashboard,
  MessageSquare,
  CalendarCheck,
  CalendarDays,
  Users,
  Package,
  UtensilsCrossed,
  Receipt,
  CreditCard,
  Landmark,
  Settings,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

export interface NavLinkItem {
  kind: 'link'
  label: string
  href: string
  icon: LucideIcon
  permission?: string
}

export interface NavGroupItem {
  kind: 'group'
  id: string
  label: string
  icon: LucideIcon
  children: NavLinkItem[]
}

export type AdminNavEntry = NavLinkItem | NavGroupItem

export function navGroupContainsPath(group: NavGroupItem, pathname: string): boolean {
  return group.children.some(
    (child) => pathname === child.href || pathname.startsWith(`${child.href}/`)
  )
}

export const adminNav: AdminNavEntry[] = [
  { kind: 'link', label: 'Dashboard', href: '/admin', icon: LayoutDashboard, permission: 'dashboard:view' },
  {
    kind: 'link',
    label: 'Enquiries',
    href: '/admin/enquiries',
    icon: MessageSquare,
    permission: 'enquiries:view',
  },
  {
    kind: 'link',
    label: 'Bookings',
    href: '/admin/bookings',
    icon: CalendarCheck,
    permission: 'bookings:view',
  },
  {
    kind: 'link',
    label: 'Calendar',
    href: '/admin/calendar',
    icon: CalendarDays,
    permission: 'calendar:view',
  },
  {
    kind: 'link',
    label: 'Customers',
    href: '/admin/customers',
    icon: Users,
    permission: 'customers:view',
  },
  {
    kind: 'link',
    label: 'Packages',
    href: '/admin/packages',
    icon: Package,
    permission: 'packages:view',
  },
  {
    kind: 'link',
    label: 'Catering Menu',
    href: '/admin/catering',
    icon: UtensilsCrossed,
    permission: 'catering:view',
  },
  {
    kind: 'group',
    id: 'accounts',
    label: 'Accounts',
    icon: Landmark,
    children: [
      {
        kind: 'link',
        label: 'Invoices',
        href: '/admin/invoices',
        icon: Receipt,
        permission: 'invoices:view',
      },
      {
        kind: 'link',
        label: 'Payments',
        href: '/admin/payments',
        icon: CreditCard,
        permission: 'payments:view',
      },
    ],
  },
  {
    kind: 'group',
    id: 'staff',
    label: 'Staff Management',
    icon: UsersRound,
    children: [
      {
        kind: 'link',
        label: 'Staff List',
        href: '/admin/staff',
        icon: UsersRound,
        permission: 'staff:view',
      },
      {
        kind: 'link',
        label: 'Staff Rota',
        href: '/admin/staff/rota',
        icon: CalendarCheck,
        permission: 'staff:view',
      },
    ],
  },
  {
    kind: 'link',
    label: 'Settings',
    href: '/admin/settings',
    icon: Settings,
    permission: 'settings:view',
  },
]
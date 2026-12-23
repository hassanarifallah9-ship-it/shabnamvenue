import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import {
  Briefcase,
  Cake,
  CalendarCheck,
  CalendarDays,
  Eye,
  Heart,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  Trash2,
  User,
  UtensilsCrossed,
  Wallet,
  Wine,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DataTable } from '@/components/ui/data-table'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SelectMenu } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/contexts/auth-context'
import {
  deleteAdminBooking,
  fetchAdminBooking,
  fetchAdminBookings,
  updateAdminBookingStatus,
  type AdminBookingDetail,
  type AdminBookingListItem,
  type BookingFoodCourse,
  type BookingStatus,
} from '@/lib/admin-api'
import { formatUkDate, ukDaysUntil } from '@/lib/datetime'
import { slotLabel } from '@/lib/slots'
import { cn } from '@/lib/utils'
import {
  adminDialogLg,
  adminPage,
  adminPageHeader,
  adminPageHeaderActions,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminPanelToolbar,
  adminStatGrid4,
} from '@/lib/admin-page-shell'
import { adminTableMinWidth } from '@/lib/admin-table-scroll'
import { formatGbp } from '@/lib/format'
import { BookingCreateForm } from '@/pages/admin/booking-create-form'

const STATUS_OPTIONS: BookingStatus[] = [
  'PROVISIONAL',
  'CONFIRMED',
  'CANCELLED',
  'COMPLETED',
]

const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  PROVISIONAL: 'Provisional',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
}

const COURSE_LABEL: Record<BookingFoodCourse, string> = {
  CANAPE: 'Canapés',
  STARTER: 'Starters',
  PREMIUM_STARTER: 'Premium starters',
  MAIN: 'Mains',
  PREMIUM_MAIN: 'Premium mains',
  DESSERT: 'Desserts',
}

function statusVariant(
  status: BookingStatus
): 'gold' | 'default' | 'success' | 'danger' | 'warning' {
  switch (status) {
    case 'PROVISIONAL':
      return 'gold'
    case 'CONFIRMED':
      return 'success'
    case 'COMPLETED':
      return 'default'
    case 'CANCELLED':
      return 'danger'
    default:
      return 'warning'
  }
}

const BOOKING_COL = {
  reference: '6.75rem',
  customer: '11rem',
  event: '10.5rem',
  date: '8.75rem',
  status: '7.5rem',
  totalDeposit: '12.5rem',
  actions: '9.5rem',
} as const

const BOOKING_TABLE_MIN_WIDTH = adminTableMinWidth(...Object.values(BOOKING_COL))


function customerName(c: { firstName: string; lastName: string }) {
  return `${c.firstName} ${c.lastName}`.trim()
}

function BookingDetailSection({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: typeof User
  children: ReactNode
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${bookingModalAccentClass}`}
        >
          <Icon className="h-4 w-4" strokeWidth={2} />
        </span>
        <h3 className="text-sm font-semibold tracking-tight text-black">{title}</h3>
      </div>
      <div className="overflow-x-auto rounded-xl border border-black/10 bg-white shadow-sm ring-1 ring-black/[0.04] [&_table]:w-full [&_table]:table-fixed">
        {children}
      </div>
    </section>
  )
}

/** Shared accent for modal header, table heads, and section icons */
const bookingModalAccentClass = 'bg-neutral-750'

const detailTable =
  'w-full border-collapse text-sm text-black [&_tbody_tr:nth-child(even)_td]:bg-neutral-50/60'
const detailTh = `border-b border-white/10 ${bookingModalAccentClass} px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-white`
const detailTdLabel =
  'w-[34%] border-b border-r border-black/10 px-4 py-3 align-top text-xs font-medium uppercase tracking-wide text-neutral-500'
const detailTdLabelCompact =
  'w-[4.75rem] max-w-[4.75rem] border-b border-r border-black/10 px-2.5 py-3 align-top text-[10px] font-semibold uppercase tracking-wide text-neutral-500'
const detailThCompact = `w-[4.75rem] max-w-[4.75rem] border-b border-white/10 ${bookingModalAccentClass} px-2.5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-white`
const detailTd =
  'border-b border-black/10 px-4 py-3 align-top font-medium break-words text-black'
const detailTdNowrap =
  'border-b border-black/10 px-4 py-3 align-top text-sm font-medium whitespace-nowrap text-black'
const detailRowLast = '[&_tbody_tr:last-child_td]:border-b-0'

function eventTypeSpotlight(eventType: string): {
  Icon: LucideIcon
  shimmer: string
  tagline: string
} {
  const key = eventType.toLowerCase()
  if (key.includes('wedding')) {
    return {
      Icon: Heart,
      shimmer: 'from-rose-200/80 via-amber-100/60 to-neutral-100',
      tagline: 'A day to remember',
    }
  }
  if (key.includes('mehndi')) {
    return {
      Icon: Sparkles,
      shimmer: 'from-amber-200/90 via-lime-100/50 to-neutral-100',
      tagline: 'Colour, music & celebration',
    }
  }
  if (key.includes('reception')) {
    return {
      Icon: Wine,
      shimmer: 'from-violet-200/70 via-rose-100/50 to-neutral-100',
      tagline: 'Evening reception',
    }
  }
  if (key.includes('birthday')) {
    return {
      Icon: Cake,
      shimmer: 'from-sky-200/80 via-pink-100/60 to-neutral-100',
      tagline: 'Birthday celebration',
    }
  }
  if (key.includes('corporate')) {
    return {
      Icon: Briefcase,
      shimmer: 'from-slate-300/70 via-neutral-200/50 to-neutral-100',
      tagline: 'Corporate hosting',
    }
  }
  return {
    Icon: CalendarDays,
    shimmer: 'from-neutral-300/60 via-white to-neutral-100',
    tagline: 'Hosted at Shabnam',
  }
}

function eventCountdownLabel(eventDate: string) {
  const days = ukDaysUntil(eventDate)
  if (days < 0) return 'Event date has passed'
  if (days === 0) return 'Happening today'
  if (days === 1) return '1 day until the event'
  return `${days} days until the event`
}

function foodCoursesWithItems(detail: AdminBookingDetail) {
  return (Object.keys(COURSE_LABEL) as BookingFoodCourse[]).filter((course) =>
    detail.foodSelections.some((f) => f.course === course)
  )
}

function BookingFoodMenuSummary({ detail }: { detail: AdminBookingDetail }) {
  const courses = foodCoursesWithItems(detail)
  const totalDishes = detail.foodSelections.length
  return (
    <aside className="relative flex min-h-[12rem] flex-col justify-between overflow-hidden border-t border-black/10 bg-gradient-to-br from-amber-100/70 via-orange-50/50 to-neutral-50 p-5 lg:min-h-0 lg:border-l lg:border-t-0">
      <div className="booking-event-shimmer pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-200/30 via-transparent to-lime-100/20" />
      <div className="booking-event-orbit pointer-events-none absolute -right-6 top-4 h-24 w-24 rounded-full bg-amber-400/15 blur-2xl" />
      <div
        className="booking-event-orbit pointer-events-none absolute -bottom-8 left-2 h-20 w-20 rounded-full bg-orange-300/10 blur-xl"
        style={{ animationDelay: '2s' }}
      />
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
              Menu overview
            </p>
            {detail.cateringPackage ? (
              <p className="mt-1 text-sm font-bold leading-snug text-black">
                {detail.cateringPackage.name}
              </p>
            ) : (
              <p className="mt-1 text-sm font-bold text-black">Selected menu</p>
            )}
            <p className="mt-0.5 text-xs text-neutral-600">
              {detail.guestCount} guests · {courses.length} course
              {courses.length === 1 ? '' : 's'}
            </p>
          </div>
          <span
            className={`booking-event-float flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md ${bookingModalAccentClass}`}
          >
            <UtensilsCrossed className="h-5 w-5" strokeWidth={1.75} />
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-black/10 bg-white/80 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Dishes
            </p>
            <p className="mt-0.5 text-lg font-bold tabular-nums text-black">{totalDishes}</p>
          </div>
          <div className="rounded-xl border border-black/10 bg-white/80 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
              Courses
            </p>
            <p className="mt-0.5 text-lg font-bold tabular-nums text-black">{courses.length}</p>
          </div>
        </div>
      </div>
      <div className="relative mt-4 space-y-2 border-t border-black/10 pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
          By course
        </p>
        <div className="flex flex-wrap gap-1.5">
          {courses.map((course) => {
            const count = detail.foodSelections.filter((f) => f.course === course).length
            return (
              <span
                key={course}
                className="rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-black shadow-sm"
              >
                {COURSE_LABEL[course]}
                <span className="ml-1.5 tabular-nums text-neutral-500">{count}</span>
              </span>
            )
          })}
        </div>
      </div>
    </aside>
  )
}

function BookingEventSpotlight({ detail }: { detail: AdminBookingDetail }) {
  const { Icon, shimmer, tagline } = eventTypeSpotlight(detail.eventType)
  return (
    <div className="animate-fade-in relative flex min-h-[11rem] flex-1 flex-col justify-between overflow-hidden rounded-xl border border-black/10 bg-white p-5 shadow-sm ring-1 ring-black/[0.04]">
      <div
        className={`booking-event-shimmer pointer-events-none absolute inset-0 bg-gradient-to-br ${shimmer}`}
      />
      <div className="booking-event-orbit pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-black/[0.06] blur-2xl" />
      <div
        className="booking-event-orbit pointer-events-none absolute -bottom-12 -left-6 h-28 w-28 rounded-full bg-black/[0.04] blur-xl"
        style={{ animationDelay: '1.5s' }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
            Event spotlight
          </p>
          <p className="mt-1 text-xl font-bold tracking-tight text-black">{detail.eventType}</p>
          <p className="mt-0.5 text-xs text-neutral-600">{tagline}</p>
        </div>
        <span
          className={`booking-event-float flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg ${bookingModalAccentClass}`}
        >
          <Icon className="h-7 w-7" strokeWidth={1.75} />
        </span>
      </div>
      <div className="relative mt-6 space-y-2 border-t border-black/10 pt-4">
        <p className="text-sm font-semibold text-black">{eventCountdownLabel(detail.eventDate)}</p>
        <p className="text-xs text-neutral-600">
          {formatUkDate(detail.eventDate)} · {slotLabel(detail.eventTimeSlot)} ·{' '}
          <span className="font-medium text-black">{detail.guestCount} guests</span>
        </p>
      </div>
    </div>
  )
}

export function BookingsPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('bookings:manage')
  const [createOpen, setCreateOpen] = useState(false)
  const [items, setItems] = useState<AdminBookingListItem[]>([])
  const [counts, setCounts] = useState<Partial<Record<BookingStatus, number>>>({})
  const [total, setTotal] = useState(0)
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<AdminBookingDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [editStatus, setEditStatus] = useState<BookingStatus>('PROVISIONAL')
  const [notesInternal, setNotesInternal] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string
    reference: string
    customer: { firstName: string; lastName: string }
  } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const hasLoadedOnce = useRef(false)

  const loadList = useCallback(
    async (qOverride?: string) => {
      if (hasLoadedOnce.current) setRefreshing(true)
      try {
        const data = await fetchAdminBookings({
          status: statusFilter ? (statusFilter as BookingStatus) : undefined,
          q: (qOverride ?? search).trim() || undefined,
        })
        setItems(data.items)
        setTotal(data.total)
        setCounts(data.counts)
        hasLoadedOnce.current = true
      } catch {
        toast({
          title: 'Could not load bookings',
          description: 'Please refresh and try again.',
          variant: 'error',
        })
      } finally {
        setInitialLoading(false)
        setRefreshing(false)
      }
    },
    [statusFilter, search, toast]
  )

  useEffect(() => {
    const timer = window.setTimeout(() => void loadList(search), search ? 350 : 0)
    return () => window.clearTimeout(timer)
  }, [statusFilter, search, loadList])

  useEffect(() => {
    if (!selectedId) {
      const timer = window.setTimeout(() => {
        setDetail(null)
        setDetailLoading(false)
      }, 280)
      return () => window.clearTimeout(timer)
    }
    let active = true
    setDetailLoading(true)
    fetchAdminBooking(selectedId)
      .then((data) => {
        if (!active) return
        setDetail(data)
        setEditStatus(data.status)
        setNotesInternal(data.notesInternal ?? '')
      })
      .catch(() => {
        if (!active) return
        toast({ title: 'Could not open booking', variant: 'error' })
        setSelectedId(null)
      })
      .finally(() => {
        if (active) setDetailLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedId, toast])

  const columns = useMemo<ColumnDef<AdminBookingListItem>[]>(
    () => [
      {
        accessorKey: 'reference',
        header: 'Reference',
        meta: {
          colWidth: BOOKING_COL.reference,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-bold tabular-nums text-black">{row.original.reference}</p>
        ),
      },
      {
        id: 'customer',
        header: 'Customer',
        meta: {
          colWidth: BOOKING_COL.customer,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-medium text-black">{customerName(row.original.customer)}</p>
        ),
      },
      {
        accessorKey: 'eventType',
        header: 'Event',
        meta: {
          colWidth: BOOKING_COL.event,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-black">{row.original.eventType}</p>
        ),
      },
      {
        id: 'eventDate',
        header: 'Date',
        meta: {
          colWidth: BOOKING_COL.date,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-black">{formatUkDate(row.original.eventDate)}</p>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        meta: {
          colWidth: BOOKING_COL.status,
          headerClassName: 'text-center',
        },
        cell: ({ row }) => (
          <div className="flex justify-center">
            <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge>
          </div>
        ),
      },
      {
        id: 'totalDeposit',
        header: 'Total / Deposit',
        meta: {
          colWidth: BOOKING_COL.totalDeposit,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="whitespace-nowrap text-sm tabular-nums text-black">
            {formatGbp(row.original.totalAmountPence)} / {formatGbp(row.original.depositAmountPence)}
          </p>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          colWidth: BOOKING_COL.actions,
          headerClassName: 'whitespace-nowrap text-right',
          cellClassName: 'whitespace-nowrap text-right',
        },
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
            <Button
              type="button"
              variant="gold"
              size="sm"
              className="rounded-lg"
              onClick={() => setSelectedId(row.original.id)}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
            {canManage ? (
              <button
                type="button"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-black/15 text-black transition-colors hover:bg-neutral-100"
                onClick={() =>
                  setDeleteTarget({
                    id: row.original.id,
                    reference: row.original.reference,
                    customer: row.original.customer,
                  })
                }
                aria-label={`Delete ${row.original.reference}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        ),
      },
    ],
    [canManage]
  )

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteAdminBooking(deleteTarget.id)
      toast({
        title: 'Booking deleted',
        description: deleteTarget.reference,
        variant: 'success',
      })
      if (selectedId === deleteTarget.id) setSelectedId(null)
      setDeleteTarget(null)
      await loadList()
    } catch {
      toast({ title: 'Could not delete booking', variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const saveStatus = async () => {
    if (!selectedId) return
    setSaving(true)
    try {
      await updateAdminBookingStatus(selectedId, {
        status: editStatus,
        notesInternal: notesInternal.trim() || undefined,
      })
      toast({
        title: 'Changes saved',
        description: 'Booking updated successfully.',
        variant: 'success',
      })
      await loadList()
      setSelectedId(null)
    } catch (err: unknown) {
      const message =
        typeof err === 'object' &&
        err &&
        'response' in err &&
        typeof (err as { response?: { data?: { error?: { message?: string } } } }).response?.data
          ?.error?.message === 'string'
          ? (err as { response: { data: { error: { message: string } } } }).response.data.error
              .message
          : 'Could not update booking.'
      toast({ title: 'Update failed', description: message, variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 shrink-0 text-gold" />
            <h1 className={adminPageTitle}>Bookings</h1>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Create and manage venue bookings. Deposit is the security fee entered by admin.
          </p>
        </div>
        <div className={adminPageHeaderActions}>
          <Button
            type="button"
            variant="gold"
            size="sm"
            className="rounded-lg px-3.5"
            onClick={() => void loadList()}
            disabled={initialLoading || refreshing}
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing || initialLoading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          <Button
            type="button"
            variant="gold"
            size="sm"
            className="rounded-lg"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            New booking
          </Button>
        </div>
      </div>

      <div className={adminStatGrid4}>
        {[
          { label: 'Total', value: total },
          { label: 'Provisional', value: counts.PROVISIONAL ?? 0 },
          { label: 'Confirmed', value: counts.CONFIRMED ?? 0 },
          { label: 'Completed', value: counts.COMPLETED ?? 0 },
        ].map((card) => (
          <Card key={card.label}>
            <CardHeader className="pb-2">
              <CardDescription>{card.label}</CardDescription>
              <CardTitle className="text-3xl text-navy">{card.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className={adminPanel}>
        <div className={adminPanelToolbar}>
          <div className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-2.5">
            <h2 className="text-base font-semibold text-black">All bookings</h2>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label htmlFor="booking-status" className="text-xs text-neutral-500">
                Status
              </Label>
              <SelectMenu
                id="booking-status"
                value={statusFilter}
                onChange={setStatusFilter}
                className="w-44"
                options={[
                  { value: '', label: 'All statuses' },
                  ...STATUS_OPTIONS.map((s) => ({
                    value: s,
                    label: BOOKING_STATUS_LABEL[s],
                  })),
                ]}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="booking-search" className="text-xs text-neutral-500">
                Search
              </Label>
              <Input
                id="booking-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email, reference…"
                className="h-9 w-56 rounded-lg border-black/15 text-black focus-visible:ring-black/20"
              />
            </div>
          </div>
        </div>
        {initialLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className={refreshing ? 'pointer-events-none min-w-0 opacity-70' : 'min-w-0'}>
            <DataTable
              columns={columns}
              data={items}
              minScrollWidth={BOOKING_TABLE_MIN_WIDTH}
            />
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
        className={adminDialogLg}
      >
        {detailLoading || !detail ? (
          <>
            <div className="flex items-center justify-between border-b border-black/10 bg-neutral-100 px-6 py-4">
              <Skeleton className="h-8 w-32" />
              <button
                type="button"
                className="cursor-pointer rounded-lg p-2 text-black hover:bg-black/5"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-40 w-full rounded-xl" />
            </div>
          </>
        ) : (
          <>
            <div
              className={`relative shrink-0 overflow-hidden px-6 pb-5 pt-5 pr-14 text-white ${bookingModalAccentClass}`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                Booking details
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="text-2xl font-bold tracking-tight">{detail.reference}</p>
                <Badge
                  variant={statusVariant(detail.status)}
                  className="border-white/20 shadow-sm"
                >
                  {detail.status.replaceAll('_', ' ')}
                </Badge>
              </div>
              <button
                type="button"
                className="absolute right-4 top-4 cursor-pointer rounded-xl border border-white/15 bg-white/10 p-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <DialogContent className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-neutral-100 to-neutral-50 p-6">
              <div className="space-y-5 text-sm text-black">
                <div className="grid gap-5 lg:grid-cols-2 lg:items-stretch">
                  <div className="flex flex-col gap-5">
              <BookingDetailSection title="Customer" icon={User}>
                <table className={`${detailTable} ${detailRowLast}`}>
                  <colgroup>
                    <col className="w-[4.75rem]" />
                    <col />
                  </colgroup>
                  <thead>
                    <tr>
                      <th className={detailThCompact}>Field</th>
                      <th className={detailTh}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className={detailTdLabelCompact}>Name</td>
                      <td className={detailTd}>{customerName(detail.customer)}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabelCompact}>Email</td>
                      <td className={detailTdNowrap} title={detail.customer.email}>
                        {detail.customer.email}
                      </td>
                    </tr>
                    <tr>
                      <td className={detailTdLabelCompact}>Phone</td>
                      <td className={detailTd}>{detail.customer.phone || '—'}</td>
                    </tr>
                  </tbody>
                </table>
              </BookingDetailSection>
                    <BookingEventSpotlight detail={detail} />
                  </div>

              <BookingDetailSection title="Event" icon={CalendarDays}>
                <table className={`${detailTable} ${detailRowLast}`}>
                  <thead>
                    <tr>
                      <th className={detailTh}>Field</th>
                      <th className={detailTh}>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className={detailTdLabel}>Type</td>
                      <td className={detailTd}>{detail.eventType}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabel}>Date</td>
                      <td className={detailTd}>{formatUkDate(detail.eventDate)}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabel}>Slot</td>
                      <td className={detailTd}>{slotLabel(detail.eventTimeSlot)}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabel}>Guests</td>
                      <td className={detailTd}>{detail.guestCount}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabel}>Venue package</td>
                      <td className={detailTd}>{detail.venuePackage.name}</td>
                    </tr>
                    {detail.cateringPackage ? (
                      <tr>
                        <td className={detailTdLabel}>Food package</td>
                        <td className={detailTd}>{detail.cateringPackage.name}</td>
                      </tr>
                    ) : null}
                    <tr>
                      <td className={detailTdLabel}>Ethnicity</td>
                      <td className={detailTd}>{detail.ethnicity}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabel}>Music</td>
                      <td className={detailTd}>{detail.musicRequired ? 'Yes' : 'No'}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabel}>Staff</td>
                      <td className={detailTd}>{detail.staffPreference.replaceAll('_', ' ')}</td>
                    </tr>
                    <tr>
                      <td className={detailTdLabel}>Extras</td>
                      <td className={detailTd}>
                        {detail.extraRooms} extra room{detail.extraRooms === 1 ? '' : 's'} ·{' '}
                        {detail.extraSecurity} security
                      </td>
                    </tr>
                  </tbody>
                </table>
              </BookingDetailSection>
                </div>

              <BookingDetailSection title="Payment summary" icon={Wallet}>
                <div className="grid divide-y divide-black/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {[
                    { label: 'Event total', amount: detail.totalAmountPence, hint: 'Quoted amount' },
                    {
                      label: 'Deposit',
                      amount: detail.depositAmountPence,
                      hint: 'Security fee',
                    },
                    {
                      label: 'Balance',
                      amount: detail.balanceAmountPence,
                      hint: 'Outstanding',
                    },
                  ].map((row) => (
                    <div key={row.label} className="bg-white px-4 py-4 sm:px-5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                        {row.label}
                      </p>
                      <p className="mt-1 text-xl font-bold tabular-nums tracking-tight text-black">
                        {formatGbp(row.amount)}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">{row.hint}</p>
                    </div>
                  ))}
                </div>
              </BookingDetailSection>

              {detail.foodSelections.length > 0 ? (
                <BookingDetailSection title="Food selection" icon={UtensilsCrossed}>
                  <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(13rem,16rem)] lg:items-stretch">
                    <div className="min-w-0 px-4 py-2">
                      {foodCoursesWithItems(detail).map((course) => {
                        const rows = detail.foodSelections.filter((f) => f.course === course)
                        return (
                          <div
                            key={course}
                            className="border-b border-black/10 py-5 last:border-b-0 last:pb-4 lg:last:pb-5"
                          >
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                              {COURSE_LABEL[course]}
                            </h4>
                            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 marker:text-neutral-400">
                              {rows.map((row) => (
                                <li key={row.id} className="text-sm font-medium text-black">
                                  {row.menuItem.name}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )
                      })}
                    </div>
                    <BookingFoodMenuSummary detail={detail} />
                  </div>
                </BookingDetailSection>
              ) : null}

              <BookingDetailSection title="Admin controls" icon={Settings2}>
                <div className="space-y-4 p-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label htmlFor="bk-status" className="text-xs font-medium text-neutral-500">
                        Booking status
                      </Label>
                      <SelectMenu
                        id="bk-status"
                        value={editStatus}
                        onChange={(v) => setEditStatus(v as BookingStatus)}
                        options={STATUS_OPTIONS.map((s) => ({
                          value: s,
                          label: s.replaceAll('_', ' '),
                        }))}
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <Label htmlFor="bk-notes" className="text-xs font-medium text-neutral-500">
                        Internal notes
                      </Label>
                      <textarea
                        id="bk-notes"
                        className="min-h-24 w-full rounded-lg border border-black/15 bg-neutral-50/50 px-3 py-2 text-sm text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
                        value={notesInternal}
                        onChange={(e) => setNotesInternal(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-black/10 pt-4">
                    <Button
                      type="button"
                      variant="gold"
                      onClick={() => void saveStatus()}
                      disabled={saving}
                    >
                      {saving ? 'Saving…' : 'Save changes'}
                    </Button>
                    {canManage ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="border-danger/30 text-danger hover:bg-danger/10"
                        onClick={() =>
                          setDeleteTarget({
                            id: detail.id,
                            reference: detail.reference,
                            customer: detail.customer,
                          })
                        }
                      >
                        Delete booking
                      </Button>
                    ) : null}
                  </div>
                </div>
              </BookingDetailSection>
              </div>
            </DialogContent>
          </>
        )}
      </Dialog>

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        contentOnly
        transparentOverlay
        className={cn(
          adminDialogLg,
          'max-h-[min(96dvh,58rem)] sm:max-w-2xl lg:max-w-3xl'
        )}
      >
        <div
          className={`relative shrink-0 overflow-hidden px-5 pb-3 pt-3.5 pr-12 text-white sm:px-6 sm:pb-3.5 sm:pt-4 ${bookingModalAccentClass}`}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
            Bookings
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight sm:text-xl">New booking</h2>
          <button
            type="button"
            className="absolute right-2.5 top-2.5 cursor-pointer rounded-lg border border-white/15 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20 sm:right-3 sm:top-3"
            onClick={() => setCreateOpen(false)}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DialogContent className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-neutral-100 to-neutral-50 p-4 sm:p-6">
          {createOpen ? (
            <BookingCreateForm
              onCancel={() => setCreateOpen(false)}
              onCreated={() => {
                setCreateOpen(false)
                void loadList()
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete booking?"
        description={
          deleteTarget
            ? `This will permanently delete ${deleteTarget.reference} (${customerName(deleteTarget.customer)}), linked invoices, and payment records. This cannot be undone.`
            : 'This will permanently delete the booking.'
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}

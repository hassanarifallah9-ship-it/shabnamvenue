import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { CalendarCheck, Eye, RefreshCw, User, Users, X } from 'lucide-react'
import {
  AdminDetailSection,
  adminDetailRowLast,
  adminDetailTable,
  adminDetailTd,
  adminDetailTdLabel,
  adminDetailTdLabelCompact,
  adminDetailTdNowrap,
  adminDetailTh,
  adminDetailThCompact,
  adminModalAccentClass,
} from '@/components/admin/admin-detail-modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import {
  fetchAdminCustomer,
  fetchAdminCustomers,
  type AdminCustomerDetail,
  type AdminCustomerSummary,
  type BookingStatus,
} from '@/lib/admin-api'
import { formatUkDate } from '@/lib/datetime'
import { formatGbp } from '@/lib/format'
import {
  adminDialogLg,
  adminPage,
  adminPageHeader,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminPanelToolbar,
  adminStatGrid2,
} from '@/lib/admin-page-shell'
import { adminTableMinWidth } from '@/lib/admin-table-scroll'
import { slotLabel } from '@/lib/slots'

const CUSTOMER_COL = {
  name: '11rem',
  email: '14rem',
  phone: '9.5rem',
  bookings: '6.5rem',
  actions: '8.5rem',
} as const

const CUSTOMER_TABLE_MIN_WIDTH = adminTableMinWidth(...Object.values(CUSTOMER_COL))

function customerName(row: { firstName: string; lastName: string }) {
  return `${row.firstName} ${row.lastName}`.trim()
}

function formatAddress(detail: AdminCustomerDetail) {
  const parts = [
    detail.addressLine1,
    detail.addressLine2,
    detail.city,
    detail.county,
    detail.postcode,
    detail.country,
  ].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : null
}

function bookingStatusVariant(
  status: BookingStatus
): 'gold' | 'default' | 'success' | 'danger' | 'muted' {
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
      return 'muted'
  }
}

export function CustomersPage() {
  const { toast } = useToast()
  const [items, setItems] = useState<AdminCustomerSummary[]>([])
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<AdminCustomerDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const hasLoadedOnce = useRef(false)

  const loadList = useCallback(
    async (qOverride?: string) => {
      if (hasLoadedOnce.current) setRefreshing(true)
      try {
        const data = await fetchAdminCustomers({
          q: (qOverride ?? search).trim() || undefined,
        })
        setItems(data.items)
        hasLoadedOnce.current = true
      } catch {
        toast({
          title: 'Could not load customers',
          description: 'Please refresh and try again.',
          variant: 'error',
        })
      } finally {
        setInitialLoading(false)
        setRefreshing(false)
      }
    },
    [search, toast]
  )

  useEffect(() => {
    const timer = window.setTimeout(() => void loadList(search), search ? 350 : 0)
    return () => window.clearTimeout(timer)
  }, [search, loadList])

  useEffect(() => {
    if (!selectedId) {
      setDetail(null)
      return
    }
    let active = true
    setDetailLoading(true)
    fetchAdminCustomer(selectedId)
      .then((data) => {
        if (!active) return
        setDetail(data)
      })
      .catch(() => {
        if (!active) return
        toast({
          title: 'Could not open customer',
          description: 'The customer record may have been removed.',
          variant: 'error',
        })
        setSelectedId(null)
      })
      .finally(() => {
        if (active) setDetailLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedId, toast])

  const totalBookingsCount = useMemo(
    () => items.reduce((acc, c) => acc + (c._count?.bookings ?? 0), 0),
    [items]
  )

  const columns = useMemo<ColumnDef<AdminCustomerSummary>[]>(
    () => [
      {
        id: 'name',
        header: 'Customer',
        meta: {
          colWidth: CUSTOMER_COL.name,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-black">{customerName(row.original)}</p>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        meta: {
          colWidth: CUSTOMER_COL.email,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-black">{row.original.email}</p>
        ),
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        meta: {
          colWidth: CUSTOMER_COL.phone,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-black">{row.original.phone || '—'}</p>
        ),
      },
      {
        id: 'bookings',
        header: 'Bookings',
        meta: {
          colWidth: CUSTOMER_COL.bookings,
          headerClassName: 'text-center',
          cellClassName: 'text-center whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-medium tabular-nums text-black">
            {row.original._count?.bookings ?? 0}
          </p>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          colWidth: CUSTOMER_COL.actions,
          headerClassName: 'whitespace-nowrap text-right',
          cellClassName: 'whitespace-nowrap text-right',
        },
        cell: ({ row }) => (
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
        ),
      },
    ],
    []
  )

  const address = detail ? formatAddress(detail) : null

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Customers</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Booking customers only. Enquiries appear here after a venue booking is created.
          </p>
        </div>
        <Button
          type="button"
          variant="gold"
          size="sm"
          className="w-full rounded-lg px-3.5 sm:w-auto"
          onClick={() => void loadList()}
          disabled={initialLoading || refreshing}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing || initialLoading ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      <div className={adminStatGrid2}>
        {[
          { label: 'Booking customers', value: items.length },
          { label: 'Total bookings', value: totalBookingsCount },
        ].map((card) => (
          <div
            key={card.label}
            className="min-w-0 rounded-2xl border border-black/10 bg-white p-4"
          >
            <p className="text-sm font-medium text-neutral-500">{card.label}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-black">{card.value}</p>
          </div>
        ))}
      </div>

      <div className={adminPanel}>
        <div className={adminPanelToolbar}>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-black">All booking customers</h2>
            <p className="text-sm text-neutral-500">Open a row to view contact details and bookings.</p>
          </div>
          <div className="space-y-1">
            <Label htmlFor="customer-search" className="text-sm text-neutral-500">
              Search
            </Label>
            <Input
              id="customer-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, phone…"
              className="h-10 w-56 border-black/15 text-sm text-black focus-visible:ring-black/20"
            />
          </div>
        </div>
        {initialLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className={refreshing ? 'pointer-events-none min-w-0 opacity-70' : 'min-w-0'}>
            <DataTable
              columns={columns}
              data={items}
              minScrollWidth={CUSTOMER_TABLE_MIN_WIDTH}
              emptyTitle="No booking customers yet"
              emptyDescription="Customers appear here automatically when a venue booking is created."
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
              className={`relative shrink-0 overflow-hidden px-6 pb-5 pt-5 pr-14 text-white ${adminModalAccentClass}`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                Customer details
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight">{customerName(detail)}</p>
              <p className="mt-2 text-sm text-white/70">{detail.email}</p>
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
                <AdminDetailSection title="Contact" icon={User}>
                  <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                    <colgroup>
                      <col className="w-[4.75rem]" />
                      <col />
                    </colgroup>
                    <thead>
                      <tr>
                        <th className={adminDetailThCompact}>Field</th>
                        <th className={adminDetailTh}>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Name</td>
                        <td className={adminDetailTd}>{customerName(detail)}</td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Email</td>
                        <td className={adminDetailTdNowrap} title={detail.email}>
                          {detail.email}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Phone</td>
                        <td className={adminDetailTd}>{detail.phone || '—'}</td>
                      </tr>
                      {detail.altPhone ? (
                        <tr>
                          <td className={adminDetailTdLabelCompact}>Alt</td>
                          <td className={adminDetailTd}>{detail.altPhone}</td>
                        </tr>
                      ) : null}
                      {detail.companyName ? (
                        <tr>
                          <td className={adminDetailTdLabelCompact}>Company</td>
                          <td className={adminDetailTd}>{detail.companyName}</td>
                        </tr>
                      ) : null}
                      {address ? (
                        <tr>
                          <td className={adminDetailTdLabelCompact}>Address</td>
                          <td className={adminDetailTd}>{address}</td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </AdminDetailSection>

                <AdminDetailSection title={`Bookings (${detail.bookings.length})`} icon={CalendarCheck}>
                  {detail.bookings.length === 0 ? (
                    <p className="p-4 text-sm text-neutral-500">No bookings for this customer yet.</p>
                  ) : (
                    <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                      <thead>
                        <tr>
                          <th className={adminDetailTh}>Reference</th>
                          <th className={adminDetailTh}>Event</th>
                          <th className={adminDetailTh}>Date</th>
                          <th className={adminDetailTh}>Status</th>
                          <th className={adminDetailTh}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.bookings.map((bk) => (
                          <tr key={bk.id}>
                            <td className={adminDetailTd}>
                              <span className="font-semibold text-black">{bk.reference}</span>
                            </td>
                            <td className={adminDetailTd}>
                              <p className="font-medium text-black">{bk.eventType}</p>
                              <p className="mt-0.5 text-xs text-neutral-500">
                                {bk.venuePackage.name} · {bk.guestCount} guests
                              </p>
                            </td>
                            <td className={adminDetailTd}>
                              {formatUkDate(bk.eventDate)} · {slotLabel(bk.eventTimeSlot)}
                            </td>
                            <td className={adminDetailTd}>
                              <Badge
                                variant={bookingStatusVariant(bk.status)}
                                className="border-black/10"
                              >
                                {bk.status.replaceAll('_', ' ')}
                              </Badge>
                            </td>
                            <td className={adminDetailTd}>
                              <p className="font-semibold tabular-nums text-black">
                                {formatGbp(bk.totalAmountPence)}
                              </p>
                              <p className="mt-0.5 text-xs text-neutral-500">
                                Deposit {formatGbp(bk.depositAmountPence)}
                              </p>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </AdminDetailSection>
              </div>
            </DialogContent>
          </>
        )}
      </Dialog>
    </div>
  )
}
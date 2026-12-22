import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import {
  Briefcase,
  CalendarDays,
  Eye,
  MessageSquare,
  RefreshCw,
  Settings2,
  Trash2,
  User,
  X,
} from 'lucide-react'
import {
  AdminDetailSection,
  AdminEventSpotlight,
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
import { SelectMenu } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { cn } from '@/lib/utils'
import {
  deleteAdminEnquiry,
  fetchAdminEnquiries,
  fetchAdminEnquiry,
  updateAdminEnquiryStatus,
  type AdminEnquiryDetail,
  type AdminEnquiryListItem,
  type EnquiryStatus,
} from '@/lib/admin-api'
import { formatUkDate, formatUkDateTime } from '@/lib/datetime'
import {
  adminDialogLg,
  adminPage,
  adminPageHeader,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminPanelToolbar,
  adminStatGrid4,
} from '@/lib/admin-page-shell'
import { adminTableMinWidth } from '@/lib/admin-table-scroll'
import { slotLabel } from '@/lib/slots'

const STATUS_OPTIONS: EnquiryStatus[] = [
  'NEW',
  'IN_REVIEW',
  'CONTACTED',
  'QUOTED',
  'CLOSED',
  'CONVERTED',
]

const STATUS_LABEL: Record<EnquiryStatus, string> = {
  NEW: 'New',
  IN_REVIEW: 'In review',
  CONTACTED: 'Contacted',
  QUOTED: 'Quoted',
  CLOSED: 'Closed',
  CONVERTED: 'Converted',
}

function enquiryStatusVariant(
  status: EnquiryStatus
): 'gold' | 'default' | 'success' | 'warning' | 'muted' | 'outline' {
  switch (status) {
    case 'NEW':
      return 'gold'
    case 'CONVERTED':
      return 'success'
    case 'QUOTED':
      return 'default'
    case 'CONTACTED':
      return 'outline'
    case 'IN_REVIEW':
      return 'warning'
    case 'CLOSED':
      return 'muted'
    default:
      return 'outline'
  }
}

function StatusPill({ status }: { status: EnquiryStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        status === 'NEW' && 'bg-black text-white',
        status === 'CONVERTED' && 'bg-black text-white',
        status === 'QUOTED' && 'border border-black text-black',
        (status === 'IN_REVIEW' || status === 'CONTACTED') &&
          'border border-black/15 bg-neutral-100 text-black',
        status === 'CLOSED' && 'bg-neutral-200 text-neutral-600'
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}

/** Table display: SV-2026-3106 → SV-3106 (year omitted). */
function formatEnquiryReference(reference: string) {
  const match = reference.match(/^SV-(\d{4})-(\d+)$/i)
  if (match) return `SV-${match[2]}`
  return reference
}

/** Seven columns — equal width so spacing stays even across the row. */
/** Fixed column widths so narrow screens scroll instead of squashing cells. */
const ENQUIRY_COL_WIDTHS = {
  reference: '6.75rem',
  customer: '11rem',
  slot: '6.25rem',
  event: '10.5rem',
  status: '7.25rem',
  submitted: '8.75rem',
  actions: '9rem',
} as const

const ENQUIRY_TABLE_MIN_WIDTH = adminTableMinWidth(...Object.values(ENQUIRY_COL_WIDTHS))

export function EnquiriesPage() {
  const { toast } = useToast()
  const [items, setItems] = useState<AdminEnquiryListItem[]>([])
  const [counts, setCounts] = useState<Partial<Record<EnquiryStatus, number>>>({})
  const [total, setTotal] = useState(0)
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<AdminEnquiryDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('NEW')
  const [deleteTarget, setDeleteTarget] = useState<AdminEnquiryListItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const hasLoadedOnce = useRef(false)

  const loadList = useCallback(
    async (qOverride?: string) => {
      if (hasLoadedOnce.current) setRefreshing(true)
      try {
        const data = await fetchAdminEnquiries({
          status: statusFilter ? (statusFilter as EnquiryStatus) : undefined,
          q: (qOverride ?? search).trim() || undefined,
        })
        setItems(data.items)
        setTotal(data.total)
        setCounts(data.counts)
        hasLoadedOnce.current = true
      } catch {
        toast({
          title: 'Could not load enquiries',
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
    const timer = window.setTimeout(
      () => {
        void loadList(search)
      },
      search ? 350 : 0
    )
    return () => window.clearTimeout(timer)
  }, [statusFilter, search, loadList])

  useEffect(() => {
    if (!selectedId) {
      setDetail(null)
      return
    }
    let active = true
    setDetailLoading(true)
    fetchAdminEnquiry(selectedId)
      .then((data) => {
        if (!active) return
        setDetail(data)
        setEditStatus(data.status)
      })
      .catch(() => {
        if (!active) return
        toast({
          title: 'Could not open enquiry',
          description: 'The enquiry may have been removed.',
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

  const columns = useMemo<ColumnDef<AdminEnquiryListItem>[]>(
    () => [
      {
        accessorKey: 'reference',
        header: 'Reference',
        meta: {
          colWidth: ENQUIRY_COL_WIDTHS.reference,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-bold tabular-nums text-black">
            {formatEnquiryReference(row.original.reference)}
          </p>
        ),
      },
      {
        accessorKey: 'fullName',
        header: 'Customer',
        meta: {
          colWidth: ENQUIRY_COL_WIDTHS.customer,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-medium text-black">{row.original.fullName}</p>
        ),
      },
      {
        id: 'slot',
        header: 'Slot',
        meta: {
          colWidth: ENQUIRY_COL_WIDTHS.slot,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-black">{slotLabel(row.original.eventTimeSlot)}</p>
        ),
      },
      {
        accessorKey: 'eventType',
        header: 'Event',
        meta: {
          colWidth: ENQUIRY_COL_WIDTHS.event,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-black">{row.original.eventType}</p>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        meta: {
          colWidth: ENQUIRY_COL_WIDTHS.status,
          headerClassName: 'text-center',
        },
        cell: ({ row }) => (
          <div className="flex justify-center">
            <StatusPill status={row.original.status} />
          </div>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Submitted',
        meta: {
          colWidth: ENQUIRY_COL_WIDTHS.submitted,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-neutral-600">{formatUkDate(row.original.createdAt)}</p>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          colWidth: ENQUIRY_COL_WIDTHS.actions,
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
            <button
              type="button"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-black/15 text-black transition-colors hover:bg-neutral-100"
              onClick={() => setDeleteTarget(row.original)}
              aria-label={`Delete ${row.original.reference}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ),
      },
    ],
    []
  )

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteAdminEnquiry(deleteTarget.id)
      if (selectedId === deleteTarget.id) setSelectedId(null)
      setDeleteTarget(null)
      toast({ title: 'Enquiry deleted', variant: 'success' })
      await loadList()
    } catch {
      toast({
        title: 'Delete failed',
        description: 'Could not delete this enquiry.',
        variant: 'error',
      })
    } finally {
      setDeleting(false)
    }
  }

  const saveStatus = async () => {
    if (!selectedId) return
    setSaving(true)
    try {
      await updateAdminEnquiryStatus(selectedId, {
        status: editStatus,
      })
      toast({ title: 'Enquiry updated', variant: 'success' })
      await loadList()
      setSelectedId(null)
    } catch {
      toast({
        title: 'Update failed',
        description: 'Could not save enquiry status.',
        variant: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Enquiries</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Website enquiries. These become bookings only after you quote and confirm offline.
          </p>
        </div>
        <Button
          type="button"
          variant="gold"
          size="sm"
          className="w-full shrink-0 rounded-lg px-3.5 sm:w-auto sm:self-center"
          onClick={() => void loadList()}
          disabled={initialLoading || refreshing}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing || initialLoading ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      <div className={adminStatGrid4}>
        {[
          { label: 'Total', value: total },
          { label: 'New', value: counts.NEW ?? 0 },
          { label: 'In review', value: counts.IN_REVIEW ?? 0 },
          { label: 'Contacted', value: counts.CONTACTED ?? 0 },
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
          <div className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-2.5">
            <h2 className="text-base font-semibold text-black">All enquiries</h2>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label htmlFor="enquiry-status" className="text-xs text-neutral-500">
                Status
              </Label>
              <SelectMenu
                id="enquiry-status"
                value={statusFilter}
                onChange={setStatusFilter}
                className="w-44"
                options={[
                  { value: '', label: 'All statuses' },
                  ...STATUS_OPTIONS.map((status) => ({
                    value: status,
                    label: STATUS_LABEL[status],
                  })),
                ]}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="enquiry-search" className="text-xs text-neutral-500">
                Search
              </Label>
              <Input
                id="enquiry-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email, reference…"
                className="h-9 w-56 border-black/15 text-sm text-black focus-visible:ring-black/20"
              />
            </div>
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
              minScrollWidth={ENQUIRY_TABLE_MIN_WIDTH}
              emptyTitle="No enquiries yet"
              emptyDescription="When a customer submits the enquiry form, it will appear here."
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete enquiry?"
        description={
          deleteTarget
            ? `This will permanently delete ${deleteTarget.reference} (${deleteTarget.fullName}). This cannot be undone.`
            : 'This will permanently delete the enquiry.'
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />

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
                Enquiry details
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="text-2xl font-bold tracking-tight">
                  {formatEnquiryReference(detail.reference)}
                </p>
                <Badge variant={enquiryStatusVariant(detail.status)} className="border-white/20 shadow-sm">
                  {STATUS_LABEL[detail.status]}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-white/70">
                Submitted {formatUkDateTime(detail.createdAt)}
              </p>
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
                    <AdminDetailSection title="Customer" icon={User}>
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
                            <td className={adminDetailTd}>{detail.fullName}</td>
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
                          <tr>
                            <td className={adminDetailTdLabelCompact}>Contact</td>
                            <td className={adminDetailTd}>{detail.preferredContactMethod}</td>
                          </tr>
                          {detail.address ? (
                            <tr>
                              <td className={adminDetailTdLabelCompact}>Address</td>
                              <td className={adminDetailTd}>{detail.address}</td>
                            </tr>
                          ) : null}
                        </tbody>
                      </table>
                    </AdminDetailSection>
                    <AdminEventSpotlight
                      eventType={detail.eventType}
                      eventDate={detail.eventDate}
                      eventTimeSlot={detail.eventTimeSlot}
                      guestCount={detail.expectedGuests}
                    />
                  </div>

                  <AdminDetailSection title="Event" icon={CalendarDays}>
                    <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                      <thead>
                        <tr>
                          <th className={adminDetailTh}>Field</th>
                          <th className={adminDetailTh}>Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className={adminDetailTdLabel}>Type</td>
                          <td className={adminDetailTd}>{detail.eventType}</td>
                        </tr>
                        <tr>
                          <td className={adminDetailTdLabel}>Date</td>
                          <td className={adminDetailTd}>{formatUkDate(detail.eventDate)}</td>
                        </tr>
                        <tr>
                          <td className={adminDetailTdLabel}>Slot</td>
                          <td className={adminDetailTd}>{slotLabel(detail.eventTimeSlot)}</td>
                        </tr>
                        <tr>
                          <td className={adminDetailTdLabel}>Guests</td>
                          <td className={adminDetailTd}>{detail.expectedGuests}</td>
                        </tr>
                        {detail.eventDescription ? (
                          <tr>
                            <td className={adminDetailTdLabel}>Description</td>
                            <td className={adminDetailTd}>{detail.eventDescription}</td>
                          </tr>
                        ) : null}
                        {detail.facilitiesNotes ? (
                          <tr>
                            <td className={adminDetailTdLabel}>Extras</td>
                            <td className={adminDetailTd}>{detail.facilitiesNotes}</td>
                          </tr>
                        ) : null}
                      </tbody>
                    </table>
                  </AdminDetailSection>
                </div>

                <AdminDetailSection title="Package" icon={Briefcase}>
                  <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                    <thead>
                      <tr>
                        <th className={adminDetailTh}>Field</th>
                        <th className={adminDetailTh}>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className={adminDetailTdLabel}>Selection</td>
                        <td className={adminDetailTd}>
                          {detail.packageSelectionType.replaceAll('_', ' ')}
                        </td>
                      </tr>
                      {detail.venuePackage ? (
                        <tr>
                          <td className={adminDetailTdLabel}>Venue package</td>
                          <td className={adminDetailTd}>
                            {detail.venuePackage.name} (max {detail.venuePackage.capacityMax})
                          </td>
                        </tr>
                      ) : null}
                      {detail.customPackageNotes ? (
                        <tr>
                          <td className={adminDetailTdLabel}>Notes</td>
                          <td className={adminDetailTd}>{detail.customPackageNotes}</td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </AdminDetailSection>

                <AdminDetailSection title="Admin controls" icon={Settings2}>
                  <div className="space-y-4 p-4">
                    <div className="space-y-1">
                      <Label htmlFor="detail-status" className="text-xs font-medium text-neutral-500">
                        Enquiry status
                      </Label>
                      <SelectMenu
                        id="detail-status"
                        value={editStatus}
                        onChange={(v) => setEditStatus(v as EnquiryStatus)}
                        options={STATUS_OPTIONS.map((status) => ({
                          value: status,
                          label: STATUS_LABEL[status],
                        }))}
                      />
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
                    </div>
                  </div>
                </AdminDetailSection>
              </div>
            </DialogContent>
          </>
        )}
      </Dialog>
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import {
  AlertTriangle,
  CalendarRange,
  Eye,
  History,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  User,
  X,
} from 'lucide-react'
import {
  AdminDetailSection,
  adminDetailRowLast,
  adminDetailTable,
  adminDetailTd,
  adminDetailTdLabelCompact,
  adminDetailTdNowrap,
  adminDetailTh,
  adminDetailThCompact,
  adminModalAccentClass,
} from '@/components/admin/admin-detail-modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
  checkStaffRotaConflict,
  createStaffRotaAssignment,
  deleteStaffRotaAssignment,
  fetchStaffRota,
  fetchStaffRotaBookings,
  fetchVenueStaff,
  updateStaffRotaAssignment,
  type StaffRotaBookingOption,
  type StaffRotaItem,
  type VenueStaffItem,
  type VenueStaffRole,
} from '@/lib/admin-api'
import { VENUE_STAFF_ROLE_OPTIONS, venueStaffRoleLabel } from '@/lib/staff-roles'
import { formatUkDate, formatUkDateTime } from '@/lib/datetime'
import { slotLabel } from '@/lib/slots'
import {
  adminDialogMd,
  adminDialogXl,
  adminPage,
  adminPageHeader,
  adminPageHeaderActions,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminPanelToolbar,
  adminStatGrid2,
} from '@/lib/admin-page-shell'
import { adminTableMinWidth } from '@/lib/admin-table-scroll'

/** Prisma `@updatedAt` bumps on create — only show "Updated" after a real edit. */
function rotaAssignmentWasEdited(item: StaffRotaItem) {
  return Math.abs(new Date(item.updatedAt).getTime() - new Date(item.createdAt).getTime()) > 60_000
}

type AssignForm = {
  staffId: string
  bookingId: string
  dutyRole: VenueStaffRole
}

const emptyAssign = (): AssignForm => ({
  staffId: '',
  bookingId: '',
  dutyRole: 'WAITER',
})

const ROTA_COL = {
  staff: '11rem',
  eventType: '11rem',
  date: '8.75rem',
  duty: '9.5rem',
  actions: '8.5rem',
} as const

const ROTA_TABLE_MIN_WIDTH = adminTableMinWidth(...Object.values(ROTA_COL))

export function StaffRotaPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('staff:manage')

  const [items, setItems] = useState<StaffRotaItem[]>([])
  const [staffList, setStaffList] = useState<VenueStaffItem[]>([])
  const [bookings, setBookings] = useState<StaffRotaBookingOption[]>([])
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [filterDate, setFilterDate] = useState('')
  const [filterBookingId, setFilterBookingId] = useState('')
  const [search, setSearch] = useState('')
  const hasLoadedOnce = useRef(false)

  const [selected, setSelected] = useState<StaffRotaItem | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<StaffRotaItem | null>(null)
  const [form, setForm] = useState<AssignForm>(emptyAssign())
  const [saving, setSaving] = useState(false)
  const [conflictMsg, setConflictMsg] = useState<string | null>(null)
  const [previewEmail, setPreviewEmail] = useState('')
  const [previewEventDate, setPreviewEventDate] = useState('')
  const [previewEventType, setPreviewEventType] = useState('')
  const [previewSlot, setPreviewSlot] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<StaffRotaItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadMeta = useCallback(async () => {
    const [staffRes, bookingsRes] = await Promise.all([
      fetchVenueStaff(),
      fetchStaffRotaBookings(),
    ])
    setStaffList(staffRes.items)
    setBookings(bookingsRes.items)
  }, [])

  const loadList = useCallback(async () => {
    if (hasLoadedOnce.current) setRefreshing(true)
    try {
      const data = await fetchStaffRota({
        eventDate: filterDate || undefined,
        bookingId: filterBookingId || undefined,
        q: search.trim() || undefined,
      })
      setItems(data.items)
      hasLoadedOnce.current = true
    } catch {
      toast({ title: 'Could not load rota', variant: 'error' })
    } finally {
      setInitialLoading(false)
      setRefreshing(false)
    }
  }, [filterBookingId, filterDate, search, toast])

  useEffect(() => {
    void loadMeta().catch(() => {
      toast({ title: 'Could not load staff or bookings', variant: 'error' })
    })
  }, [loadMeta, toast])

  useEffect(() => {
    const timer = window.setTimeout(() => void loadList(), search ? 350 : 0)
    return () => window.clearTimeout(timer)
  }, [loadList, search, filterDate, filterBookingId])

  const selectedStaff = useMemo(
    () => staffList.find((s) => s.id === form.staffId) ?? null,
    [staffList, form.staffId]
  )

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === form.bookingId) ?? null,
    [bookings, form.bookingId]
  )

  const runConflictCheck = useCallback(
    async (staffId: string, bookingId: string, excludeAssignmentId?: string) => {
      if (!staffId || !bookingId) {
        setConflictMsg(null)
        return
      }
      try {
        const result = await checkStaffRotaConflict({
          staffId,
          bookingId,
          excludeAssignmentId,
        })
        if (result.conflict && result.conflicts[0]) {
          const c = result.conflicts[0]
          setConflictMsg(
            `${selectedStaff?.name ?? 'Staff'} is already on ${c.bookingReference} (${c.eventType}) on the same date & ${slotLabel(c.eventTimeSlot)} slot.`
          )
        } else {
          setConflictMsg(null)
        }
      } catch {
        setConflictMsg(null)
      }
    },
    [selectedStaff?.name]
  )

  useEffect(() => {
    if (!modalOpen) return
    if (selectedStaff) {
      setPreviewEmail(selectedStaff.email)
      if (!editing) {
        setForm((f) => ({ ...f, dutyRole: selectedStaff.defaultRole }))
      }
    } else {
      setPreviewEmail('')
    }
    if (selectedBooking) {
      setPreviewEventDate(formatUkDate(selectedBooking.eventDate))
      setPreviewEventType(selectedBooking.eventType)
      setPreviewSlot(slotLabel(selectedBooking.eventTimeSlot))
    } else {
      setPreviewEventDate('')
      setPreviewEventType('')
      setPreviewSlot('')
    }
    void runConflictCheck(form.staffId, form.bookingId, editing?.id)
  }, [
    modalOpen,
    selectedStaff,
    selectedBooking,
    form.staffId,
    form.bookingId,
    editing?.id,
    runConflictCheck,
    editing,
  ])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyAssign())
    setConflictMsg(null)
    setModalOpen(true)
  }

  const openEdit = (row: StaffRotaItem) => {
    setSelected(null)
    setEditing(row)
    setForm({
      staffId: row.staff.id,
      bookingId: row.booking.id,
      dutyRole: row.dutyRole,
    })
    setConflictMsg(null)
    setModalOpen(true)
  }

  const submitForm = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.staffId || !form.bookingId) {
      toast({ title: 'Select staff and booking', variant: 'error' })
      return
    }
    if (conflictMsg) {
      toast({ title: 'Resolve scheduling conflict first', variant: 'error' })
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await updateStaffRotaAssignment(editing.id, form)
        toast({ title: 'Assignment updated', variant: 'success' })
      } else {
        await createStaffRotaAssignment(form)
        toast({ title: 'Staff assigned', variant: 'success' })
      }
      setModalOpen(false)
      await loadList()
    } catch {
      toast({ title: 'Could not save assignment', variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteStaffRotaAssignment(deleteTarget.id)
      toast({ title: 'Assignment removed', variant: 'success' })
      if (selected?.id === deleteTarget.id) setSelected(null)
      setDeleteTarget(null)
      await loadList()
    } catch {
      toast({ title: 'Could not delete assignment', variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const bookingFilterOptions = useMemo(
    () => [
      { value: '', label: 'All bookings' },
      ...bookings.map((b) => ({
        value: b.id,
        label: `${b.reference} · ${formatUkDate(b.eventDate)}`,
      })),
    ],
    [bookings]
  )

  const staffSelectOptions = useMemo(
    () => [
      { value: '', label: 'Choose from staff list…' },
      ...staffList.map((s) => ({ value: s.id, label: s.name })),
    ],
    [staffList]
  )

  const bookingSelectOptions = useMemo(
    () => [
      { value: '', label: 'Confirmed booking…' },
      ...bookings.map((b) => ({
        value: b.id,
        label: `${b.reference} · ${formatUkDate(b.eventDate)} · ${slotLabel(b.eventTimeSlot)}`,
      })),
    ],
    [bookings]
  )

  const dutyRoleOptions = useMemo(
    () => VENUE_STAFF_ROLE_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
    []
  )

  const columns = useMemo<ColumnDef<StaffRotaItem>[]>(
    () => [
      {
        id: 'staff',
        header: 'Staff name',
        meta: { colWidth: ROTA_COL.staff, cellClassName: 'whitespace-nowrap' },
        cell: ({ row }) => (
          <p className="text-sm font-medium text-black">{row.original.staff.name}</p>
        ),
      },
      {
        id: 'eventType',
        header: 'Event type',
        meta: { colWidth: ROTA_COL.eventType, cellClassName: 'whitespace-nowrap' },
        cell: ({ row }) => (
          <p className="text-sm text-black">{row.original.booking.eventType}</p>
        ),
      },
      {
        id: 'date',
        header: 'Date',
        meta: { colWidth: ROTA_COL.date, cellClassName: 'whitespace-nowrap' },
        cell: ({ row }) => (
          <p className="text-sm tabular-nums text-neutral-600">
            {formatUkDate(row.original.booking.eventDate)}
          </p>
        ),
      },
      {
        id: 'duty',
        header: 'Duty role',
        meta: { colWidth: ROTA_COL.duty, cellClassName: 'whitespace-nowrap' },
        cell: ({ row }) => (
          <p className="text-sm text-black">{venueStaffRoleLabel(row.original.dutyRole)}</p>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          colWidth: ROTA_COL.actions,
          headerClassName: 'whitespace-nowrap text-right',
          cellClassName: 'whitespace-nowrap text-right',
        },
        cell: ({ row }) => (
          <Button
            type="button"
            variant="gold"
            size="sm"
            className="rounded-lg"
            onClick={() => setSelected(row.original)}
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Staff Rota</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Assign staff from your team list to confirmed bookings. Conflicts on the same date and
            slot are flagged before save.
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
          {canManage ? (
            <Button
              type="button"
              variant="gold"
              size="sm"
              className="rounded-lg"
              onClick={openCreate}
              disabled={staffList.length === 0}
            >
              <Plus className="h-4 w-4" />
              Assign staff
            </Button>
          ) : null}
        </div>
      </div>

      <div className={adminStatGrid2}>
        <div className="min-w-0 rounded-2xl border border-black/10 bg-white p-4">
          <p className="text-sm font-medium text-neutral-500">Rota assignments</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{items.length}</p>
        </div>
        <div className="min-w-0 rounded-2xl border border-black/10 bg-white p-4">
          <p className="text-sm font-medium text-neutral-500">Team on staff list</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-black">{staffList.length}</p>
        </div>
      </div>

      <div className={adminPanel}>
        <div className={adminPanelToolbar}>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-black">All assignments</h2>
            <p className="text-sm text-neutral-500">Open a row to see email, booking, and slot.</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label htmlFor="rota-date" className="text-sm text-neutral-500">
                Event date
              </Label>
              <Input
                id="rota-date"
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="h-10 w-40 border-black/15 text-sm text-black focus-visible:ring-black/20"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="rota-booking" className="text-sm text-neutral-500">
                Booking
              </Label>
              <SelectMenu
                id="rota-booking"
                value={filterBookingId}
                onChange={setFilterBookingId}
                options={bookingFilterOptions}
                className="w-52"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="rota-search" className="text-sm text-neutral-500">
                Search
              </Label>
              <Input
                id="rota-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Staff, booking…"
                className="h-10 w-48 border-black/15 text-sm text-black focus-visible:ring-black/20"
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
              minScrollWidth={ROTA_TABLE_MIN_WIDTH}
              emptyTitle="No rota assignments"
              emptyDescription="Assign staff to confirmed events from the Staff List."
            />
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
        className={adminDialogXl}
      >
        {selected ? (
          <>
            <div
              className={`relative shrink-0 overflow-hidden px-6 pb-5 pt-5 pr-14 text-white ${adminModalAccentClass}`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                Rota assignment
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight">{selected.staff.name}</p>
              <p className="mt-2 text-sm text-white/70">
                {selected.booking.eventType} · {formatUkDate(selected.booking.eventDate)} ·{' '}
                {venueStaffRoleLabel(selected.dutyRole)}
              </p>
              <button
                type="button"
                className="absolute right-4 top-4 cursor-pointer rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <DialogContent className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-neutral-100 to-neutral-50 p-6">
              <div className="space-y-5 text-sm text-black">
                <AdminDetailSection title="Staff" icon={User}>
                  <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                    <colgroup>
                      <col className="w-[5.5rem]" />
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
                        <td className={adminDetailTd}>{selected.staff.name}</td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Email</td>
                        <td className={`${adminDetailTd} break-all`}>{selected.staff.email}</td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Phone</td>
                        <td className={adminDetailTd}>{selected.staff.phone ?? '—'}</td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Default role</td>
                        <td className={adminDetailTd}>
                          {venueStaffRoleLabel(selected.staff.defaultRole)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </AdminDetailSection>

                <AdminDetailSection title="Event & booking" icon={CalendarRange}>
                  <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                    <colgroup>
                      <col className="w-[5.5rem]" />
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
                        <td className={adminDetailTdLabelCompact}>Booking</td>
                        <td className={`${adminDetailTd} font-semibold tabular-nums`}>
                          {selected.booking.reference}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Event type</td>
                        <td className={adminDetailTd}>{selected.booking.eventType}</td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Date</td>
                        <td className={adminDetailTdNowrap}>
                          {formatUkDate(selected.booking.eventDate)}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Slot</td>
                        <td className={adminDetailTd}>
                          {slotLabel(selected.booking.eventTimeSlot)}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Booking status</td>
                        <td className={adminDetailTd}>
                          <Badge variant="muted">{selected.booking.status}</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Duty role</td>
                        <td className={adminDetailTd}>
                          {venueStaffRoleLabel(selected.dutyRole)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </AdminDetailSection>

                <AdminDetailSection title="Record" icon={History}>
                  <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                    <colgroup>
                      <col className="w-[5.5rem]" />
                      <col />
                    </colgroup>
                    <tbody>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Assigned</td>
                        <td className={adminDetailTdNowrap}>
                          {formatUkDateTime(selected.createdAt)}
                        </td>
                      </tr>
                      {rotaAssignmentWasEdited(selected) ? (
                        <tr>
                          <td className={adminDetailTdLabelCompact}>Updated</td>
                          <td className={adminDetailTdNowrap}>
                            {formatUkDateTime(selected.updatedAt)}
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </AdminDetailSection>

                {canManage ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      type="button"
                      variant="gold"
                      size="sm"
                      className="rounded-lg"
                      onClick={() => openEdit(selected)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit assignment
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      className="rounded-lg"
                      onClick={() => setDeleteTarget(selected)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </Button>
                  </div>
                ) : null}
              </div>
            </DialogContent>
          </>
        ) : null}
      </Dialog>

      <Dialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        className={adminDialogMd}
      >
        <div className={`relative shrink-0 px-6 pb-4 pt-5 pr-14 text-white ${adminModalAccentClass}`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
            {editing ? 'Edit' : 'New assignment'}
          </p>
          <p className="mt-2 text-xl font-bold tracking-tight">
            {editing ? 'Update rota assignment' : 'Assign staff to event'}
          </p>
          <p className="mt-1 text-sm text-white/70">
            Staff and booking details auto-fill when you pick from the lists.
          </p>
          <button
            type="button"
            className="absolute right-4 top-4 cursor-pointer rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
            onClick={() => setModalOpen(false)}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DialogContent className="overflow-y-auto bg-white p-6">
          <form onSubmit={(e) => void submitForm(e)} className="space-y-4 text-sm text-black">
            <div className="space-y-1">
              <Label htmlFor="rota-staff" className="text-xs font-medium text-neutral-500">
                Select staff
              </Label>
              <SelectMenu
                id="rota-staff"
                value={form.staffId}
                onChange={(value) => setForm((f) => ({ ...f, staffId: value }))}
                options={staffSelectOptions}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs font-medium text-neutral-500">Email</Label>
                <Input
                  readOnly
                  value={previewEmail}
                  placeholder="Auto-filled"
                  className="border-black/15 bg-neutral-50 text-black"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium text-neutral-500">Default role</Label>
                <Input
                  readOnly
                  value={selectedStaff ? venueStaffRoleLabel(selectedStaff.defaultRole) : ''}
                  placeholder="Auto-filled"
                  className="border-black/15 bg-neutral-50 text-black"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="rota-event" className="text-xs font-medium text-neutral-500">
                Select event / booking
              </Label>
              <SelectMenu
                id="rota-event"
                value={form.bookingId}
                onChange={(value) => setForm((f) => ({ ...f, bookingId: value }))}
                options={bookingSelectOptions}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium text-neutral-500">Event date</Label>
                <Input
                  readOnly
                  value={previewEventDate}
                  className="border-black/15 bg-neutral-50 text-black"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium text-neutral-500">Event type</Label>
                <Input
                  readOnly
                  value={previewEventType}
                  className="border-black/15 bg-neutral-50 text-black"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium text-neutral-500">Slot</Label>
                <Input
                  readOnly
                  value={previewSlot}
                  className="border-black/15 bg-neutral-50 text-black"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="rota-duty" className="text-xs font-medium text-neutral-500">
                Duty role (this event)
              </Label>
              <SelectMenu
                id="rota-duty"
                value={form.dutyRole}
                onChange={(value) =>
                  setForm((f) => ({ ...f, dutyRole: value as VenueStaffRole }))
                }
                options={dutyRoleOptions}
              />
            </div>

            {conflictMsg ? (
              <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-black">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                {conflictMsg}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="gold"
              disabled={saving || Boolean(conflictMsg) || !form.staffId || !form.bookingId}
              className="w-full rounded-lg"
            >
              {saving ? 'Saving…' : editing ? 'Save assignment' : 'Assign staff'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Remove assignment?"
        description={
          deleteTarget
            ? `${deleteTarget.staff.name} will be unassigned from ${deleteTarget.booking.reference}.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
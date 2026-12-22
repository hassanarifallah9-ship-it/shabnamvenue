import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Plus, RefreshCw, Trash2, UsersRound, X } from 'lucide-react'
import { adminModalAccentClass } from '@/components/admin/admin-detail-modal'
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
  createVenueStaff,
  deleteVenueStaff,
  fetchVenueStaff,
  updateVenueStaff,
  type VenueStaffItem,
  type VenueStaffRole,
} from '@/lib/admin-api'
import { VENUE_STAFF_ROLE_OPTIONS, venueStaffRoleLabel } from '@/lib/staff-roles'
import {
  adminDialogMd,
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

type StaffFormState = {
  name: string
  email: string
  phone: string
  defaultRole: VenueStaffRole
}

const emptyForm = (): StaffFormState => ({
  name: '',
  email: '',
  phone: '',
  defaultRole: 'WAITER',
})

const STAFF_COL = {
  name: '10.5rem',
  email: '16rem',
  phone: '9rem',
  role: '9.5rem',
  actions: '11rem',
} as const

const STAFF_TABLE_MIN_WIDTH = adminTableMinWidth(...Object.values(STAFF_COL))

export function StaffListPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('staff:manage')

  const [items, setItems] = useState<VenueStaffItem[]>([])
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const hasLoadedOnce = useRef(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<VenueStaffItem | null>(null)
  const [form, setForm] = useState<StaffFormState>(emptyForm())
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<VenueStaffItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadList = useCallback(
    async (qOverride?: string) => {
      if (hasLoadedOnce.current) setRefreshing(true)
      try {
        const data = await fetchVenueStaff({
          q: (qOverride ?? search).trim() || undefined,
        })
        setItems(data.items)
        hasLoadedOnce.current = true
      } catch {
        toast({ title: 'Could not load staff', variant: 'error' })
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

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm())
    setModalOpen(true)
  }

  const openEdit = (row: VenueStaffItem) => {
    setEditing(row)
    setForm({
      name: row.name,
      email: row.email,
      phone: row.phone ?? '',
      defaultRole: row.defaultRole,
    })
    setModalOpen(true)
  }

  const submitForm = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      toast({ title: 'Name and email are required', variant: 'error' })
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await updateVenueStaff(editing.id, {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          defaultRole: form.defaultRole,
        })
        toast({ title: 'Staff updated', variant: 'success' })
      } else {
        await createVenueStaff({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          defaultRole: form.defaultRole,
        })
        toast({ title: 'Staff added', variant: 'success' })
      }
      setModalOpen(false)
      await loadList()
    } catch {
      toast({ title: 'Could not save staff', variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteVenueStaff(deleteTarget.id)
      toast({ title: 'Staff deleted', variant: 'success' })
      setDeleteTarget(null)
      await loadList()
    } catch {
      toast({ title: 'Could not delete staff', variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo<ColumnDef<VenueStaffItem>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        meta: { colWidth: STAFF_COL.name, cellClassName: 'whitespace-nowrap' },
        cell: ({ row }) => (
          <p className="text-sm font-medium text-black">{row.original.name}</p>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        meta: {
          colWidth: STAFF_COL.email,
          cellClassName: 'align-top whitespace-normal break-all',
        },
        cell: ({ row }) => (
          <p className="text-sm leading-snug text-neutral-600">{row.original.email}</p>
        ),
      },
      {
        id: 'phone',
        header: 'Phone',
        meta: { colWidth: STAFF_COL.phone, cellClassName: 'whitespace-nowrap' },
        cell: ({ row }) => (
          <p className="text-sm text-neutral-600">{row.original.phone ?? '—'}</p>
        ),
      },
      {
        id: 'defaultRole',
        header: 'Default role',
        meta: { colWidth: STAFF_COL.role, cellClassName: 'whitespace-nowrap' },
        cell: ({ row }) => (
          <p className="text-sm text-black">{venueStaffRoleLabel(row.original.defaultRole)}</p>
        ),
      },
      ...(canManage
        ? [
            {
              id: 'actions',
              header: 'Actions',
              meta: {
                colWidth: STAFF_COL.actions,
                headerClassName: 'whitespace-nowrap text-right',
                cellClassName: 'whitespace-nowrap text-right',
              },
              cell: ({ row }: { row: { original: VenueStaffItem } }) => (
                <div className="flex items-center justify-end gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="gold"
                    className="rounded-lg"
                    onClick={() => openEdit(row.original)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <button
                    type="button"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-white text-danger hover:bg-red-50"
                    onClick={() => setDeleteTarget(row.original)}
                    aria-label={`Delete ${row.original.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ),
            } satisfies ColumnDef<VenueStaffItem>,
          ]
        : []),
    ],
    [canManage]
  )

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <UsersRound className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Staff List</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Add and manage venue staff used for rota assignments.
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
            >
              <Plus className="h-4 w-4" />
              Add staff
            </Button>
          ) : null}
        </div>
      </div>

      <div className={adminStatGrid2}>
        <div className="min-w-0 rounded-2xl border border-black/10 bg-white p-4">
          <p className="text-sm font-medium text-neutral-500">Team members</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{items.length}</p>
        </div>
        <div className="min-w-0 rounded-2xl border border-black/10 bg-white p-4">
          <p className="text-sm font-medium text-neutral-500">On staff rota</p>
          <p className="mt-1 text-sm text-neutral-600">
            Assign members from Staff Rota after they are added here.
          </p>
        </div>
      </div>

      <div className={adminPanel}>
        <div className={adminPanelToolbar}>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-black">All staff</h2>
            <p className="text-sm text-neutral-500">{items.length} active on the list</p>
          </div>
          <div className="space-y-1">
            <Label htmlFor="staff-search" className="text-sm text-neutral-500">
              Search
            </Label>
            <Input
              id="staff-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, phone…"
              className="h-10 w-full min-w-0 border-black/15 text-sm text-black focus-visible:ring-black/20 sm:w-56"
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
              minScrollWidth={STAFF_TABLE_MIN_WIDTH}
              emptyTitle="No staff yet"
              emptyDescription="Add your first team member to use the staff rota."
            />
          </div>
        )}
      </div>

      <Dialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        className={adminDialogMd}
      >
        <div className={`relative shrink-0 px-6 pb-4 pt-5 pr-14 text-white ${adminModalAccentClass}`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
            {editing ? 'Edit' : 'New staff'}
          </p>
          <p className="mt-2 text-xl font-bold tracking-tight">
            {editing ? 'Update team member' : 'Add team member'}
          </p>
          <p className="mt-1 text-sm text-white/70">
            Staff must be on this list before they can be assigned on the rota.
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
              <Label htmlFor="staff-name" className="text-xs font-medium text-neutral-500">
                Name
              </Label>
              <Input
                id="staff-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="border-black/15 text-black focus-visible:ring-black/20"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-email" className="text-xs font-medium text-neutral-500">
                Email
              </Label>
              <Input
                id="staff-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="border-black/15 text-black focus-visible:ring-black/20"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-phone" className="text-xs font-medium text-neutral-500">
                Phone (optional)
              </Label>
              <Input
                id="staff-phone"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="border-black/15 text-black focus-visible:ring-black/20"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="staff-role" className="text-xs font-medium text-neutral-500">
                Default role
              </Label>
              <SelectMenu
                id="staff-role"
                value={form.defaultRole}
                onChange={(value) =>
                  setForm((f) => ({ ...f, defaultRole: value as VenueStaffRole }))
                }
                options={VENUE_STAFF_ROLE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              />
            </div>
            <Button type="submit" variant="gold" disabled={saving} className="w-full rounded-lg">
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add staff'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete staff member?"
        description={
          deleteTarget
            ? `${deleteTarget.name} will be removed and all rota assignments for them will be deleted.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
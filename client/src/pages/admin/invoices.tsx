import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import {
  Download,
  Eye,
  FileText,
  Plus,
  Receipt,
  RefreshCw,
  Trash2,
  User,
  Wallet,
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
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/contexts/auth-context'
import {
  createAdminInvoice,
  deleteAdminInvoice,
  fetchAdminInvoices,
  fetchPaymentLedgers,
  updateAdminInvoiceStatus,
  type AdminInvoiceItem,
  type CustomerPaymentLedger,
  type InvoiceType,
} from '@/lib/admin-api'
import { formatUkDate } from '@/lib/datetime'
import { formatGbp } from '@/lib/format'
import {
  adminDialogLg,
  adminDialogMd,
  adminPage,
  adminPageHeader,
  adminPageHeaderActions,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminPanelToolbar,
  adminStatGrid3,
} from '@/lib/admin-page-shell'
import { adminTableMinWidth } from '@/lib/admin-table-scroll'

const INVOICE_COL = {
  invoice: '7.25rem',
  customer: '11rem',
  status: '8.25rem',
  total: '9.5rem',
  created: '8.75rem',
  actions: '12rem',
} as const

const INVOICE_TABLE_MIN_WIDTH = adminTableMinWidth(...Object.values(INVOICE_COL))

function defaultAmountForType(ledger: CustomerPaymentLedger, type: InvoiceType): string {
  if (type === 'DEPOSIT') return String(ledger.depositRequiredPence / 100)
  if (type === 'BALANCE') return String(ledger.eventRemainingPence / 100)
  return String(ledger.eventTotalPence / 100)
}

export function InvoicesPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('invoices:manage')

  const [items, setItems] = useState<AdminInvoiceItem[]>([])
  const [total, setTotal] = useState(0)
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [dueFilter, setDueFilter] = useState<'all' | 'unpaid'>('all')
  const hasLoadedOnce = useRef(false)

  const [selected, setSelected] = useState<AdminInvoiceItem | null>(null)
  const [editNotes, setEditNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<AdminInvoiceItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [createOpen, setCreateOpen] = useState(false)
  const [ledgers, setLedgers] = useState<CustomerPaymentLedger[]>([])
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    bookingId: '',
    type: 'FULL' as InvoiceType,
    amount: '',
    dueDate: '',
    notes: '',
  })

  const loadList = useCallback(
    async (qOverride?: string) => {
      if (hasLoadedOnce.current) setRefreshing(true)
      try {
        const data = await fetchAdminInvoices({
          q: (qOverride ?? search).trim() || undefined,
          due: dueFilter === 'unpaid' ? 'unpaid' : undefined,
        })
        setItems(data.items)
        setTotal(data.total)
        hasLoadedOnce.current = true
      } catch {
        toast({
          title: 'Could not load invoices',
          description: 'Please refresh and try again.',
          variant: 'error',
        })
      } finally {
        setInitialLoading(false)
        setRefreshing(false)
      }
    },
    [search, dueFilter, toast]
  )

  useEffect(() => {
    const timer = window.setTimeout(() => void loadList(search), search ? 350 : 0)
    return () => window.clearTimeout(timer)
  }, [search, dueFilter, loadList])

  const invoiceStatusLabel = (status: AdminInvoiceItem['status']) => {
    switch (status) {
      case 'ISSUED':
        return 'Unpaid'
      case 'PARTIALLY_PAID':
        return 'Partially paid'
      case 'PAID':
        return 'Paid'
      case 'DRAFT':
        return 'Draft'
      case 'CANCELLED':
        return 'Cancelled'
    }
  }

  const openCreate = async () => {
    setCreateOpen(true)
    try {
      const data = await fetchPaymentLedgers()
      setLedgers(data.items)
      if (data.items[0] && !form.bookingId) {
        const l = data.items[0]
        setForm((f) => ({
          ...f,
          bookingId: l.bookingId,
          amount: defaultAmountForType(l, f.type),
        }))
      }
    } catch {
      toast({ title: 'Could not load bookings', variant: 'error' })
    }
  }

  const openDetail = (item: AdminInvoiceItem) => {
    setSelected(item)
    setEditNotes(item.notes ?? '')
  }

  const submitCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.bookingId) {
      toast({ title: 'Select a booking', variant: 'error' })
      return
    }
    const amount = form.amount.trim() ? Number(form.amount) : undefined
    if (amount !== undefined && (Number.isNaN(amount) || amount <= 0)) {
      toast({ title: 'Enter a valid amount in £', variant: 'error' })
      return
    }

    setCreating(true)
    try {
      const created = await createAdminInvoice({
        bookingId: form.bookingId,
        type: form.type,
        amount,
        dueDate: form.dueDate || undefined,
        notes: form.notes.trim() || undefined,
      })
      toast({
        title: 'Invoice created',
        description: created.invoiceNumber,
        variant: 'success',
      })
      setCreateOpen(false)
      setForm({
        bookingId: '',
        type: 'FULL',
        amount: '',
        dueDate: '',
        notes: '',
      })
      await loadList()
    } catch {
      toast({ title: 'Could not create invoice', variant: 'error' })
    } finally {
      setCreating(false)
    }
  }

  const saveNotes = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const updated = await updateAdminInvoiceStatus(selected.id, {
        status: selected.status,
        notes: editNotes.trim() || undefined,
      })
      setSelected(updated)
      toast({ title: 'Invoice notes saved', variant: 'success' })
      await loadList()
    } catch {
      toast({ title: 'Update failed', variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteAdminInvoice(deleteTarget.id)
      if (selected?.id === deleteTarget.id) setSelected(null)
      toast({
        title: 'Invoice deleted',
        description: deleteTarget.invoiceNumber,
        variant: 'success',
      })
      setDeleteTarget(null)
      await loadList()
    } catch {
      toast({ title: 'Could not delete invoice', variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const totals = useMemo(() => {
    return items.reduce(
      (acc, inv) => {
        acc.paidPence += inv.liveSummary.eventPaidPence
        acc.remainingPence += inv.liveSummary.eventRemainingPence
        return acc
      },
      { paidPence: 0, remainingPence: 0 }
    )
  }, [items])

  const statusBadge = (status: AdminInvoiceItem['status']) => {
    if (status === 'PAID') return 'success' as const
    if (status === 'PARTIALLY_PAID') return 'gold' as const
    if (status === 'ISSUED') return 'danger' as const
    return 'muted' as const
  }

  const columns = useMemo<ColumnDef<AdminInvoiceItem>[]>(
    () => [
      {
        accessorKey: 'invoiceNumber',
        header: 'Invoice #',
        meta: {
          colWidth: INVOICE_COL.invoice,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <span className="text-sm font-bold tabular-nums text-black">
            {row.original.invoiceNumber}
          </span>
        ),
      },
      {
        id: 'customer',
        header: 'Customer',
        meta: {
          colWidth: INVOICE_COL.customer,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-medium text-black">
            {row.original.booking.customer.firstName} {row.original.booking.customer.lastName}
          </p>
        ),
      },
      {
        id: 'invoiceStatus',
        header: 'Status',
        meta: {
          colWidth: INVOICE_COL.status,
          headerClassName: 'text-center',
        },
        cell: ({ row }) => (
          <div className="flex justify-center">
            <Badge variant={statusBadge(row.original.status)}>
              {invoiceStatusLabel(row.original.status)}
            </Badge>
          </div>
        ),
      },
      {
        id: 'total',
        header: 'Total amount',
        meta: {
          colWidth: INVOICE_COL.total,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm tabular-nums text-black">{formatGbp(row.original.amountPence)}</p>
        ),
      },
      {
        accessorKey: 'issuedAt',
        header: 'Created',
        meta: {
          colWidth: INVOICE_COL.created,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-neutral-600">{formatUkDate(row.original.issuedAt)}</p>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          colWidth: INVOICE_COL.actions,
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
              onClick={() => openDetail(row.original)}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
            <a href={`/api/invoices/${row.original.id}/pdf`} target="_blank" rel="noreferrer">
              <Button type="button" variant="outline" size="sm" className="rounded-lg border-black/15">
                <Download className="h-3.5 w-3.5" />
                PDF
              </Button>
            </a>
            {canManage ? (
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 text-black transition-colors hover:bg-neutral-100"
                onClick={() => setDeleteTarget(row.original)}
                aria-label={`Delete ${row.original.invoiceNumber}`}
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

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Invoices</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Confirmed bookings receive an invoice automatically. Record payments on the Payments
            page to update balances here.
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
              onClick={() => void openCreate()}
            >
              <Plus className="h-4 w-4" />
              New invoice
            </Button>
          ) : null}
        </div>
      </div>

      <div className={adminStatGrid3}>
        {[
          { label: 'Total invoices', value: String(total), valueClassName: 'text-navy' },
          {
            label: 'Event paid (listed)',
            value: formatGbp(totals.paidPence),
            valueClassName: 'text-success',
          },
          {
            label: 'Event remaining (listed)',
            value: formatGbp(totals.remainingPence),
            valueClassName: 'text-danger',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="min-w-0 rounded-2xl border border-black/10 bg-white p-4"
          >
            <p className="text-sm font-medium text-neutral-500">{card.label}</p>
            <p
              className={cn(
                'mt-1 text-3xl font-bold tracking-tight tabular-nums',
                card.valueClassName
              )}
            >
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className={adminPanel}>
        <div className={adminPanelToolbar}>
          <div className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-2.5">
            <h2 className="text-base font-semibold text-black">All invoices</h2>
            <p className="text-sm text-neutral-500">
              PDF always shows latest paid, remaining, and security deposit.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={dueFilter === 'all' ? 'gold' : 'outline'}
                className="rounded-lg"
                onClick={() => setDueFilter('all')}
              >
                All
              </Button>
              <Button
                type="button"
                size="sm"
                variant={dueFilter === 'unpaid' ? 'gold' : 'outline'}
                className="rounded-lg border-black/15"
                onClick={() => setDueFilter('unpaid')}
              >
                Unpaid
              </Button>
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-search" className="text-xs text-neutral-500">
                Search
              </Label>
              <Input
                id="inv-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Invoice #, booking, customer…"
                className="h-9 w-56 border-black/15 text-sm text-black focus-visible:ring-black/20"
              />
            </div>
          </div>
        </div>
        {initialLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className={cn('min-w-0', refreshing && 'pointer-events-none opacity-70')}>
            <DataTable
              columns={columns}
              data={items}
              minScrollWidth={INVOICE_TABLE_MIN_WIDTH}
              emptyTitle="No invoices generated yet"
              emptyDescription="Click New invoice to create one for a booking."
            />
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
        className={adminDialogLg}
      >
        {selected ? (
          <>
            <div
              className={`relative shrink-0 overflow-hidden px-6 pb-5 pt-5 pr-14 text-white ${adminModalAccentClass}`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                Invoice details
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="text-2xl font-bold tracking-tight">{selected.invoiceNumber}</p>
                <Badge variant={statusBadge(selected.status)} className="border-white/20">
                  {invoiceStatusLabel(selected.status)}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-white/70">
                Created {formatUkDate(selected.issuedAt)}
                {selected.dueDate ? ` · Due ${formatUkDate(selected.dueDate)}` : ''}
              </p>
              <a
                href={`/api/invoices/${selected.id}/pdf`}
                target="_blank"
                rel="noreferrer"
                className="absolute right-14 top-4"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-white/25 bg-white/10 text-white hover:bg-white/20"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </Button>
              </a>
              <button
                type="button"
                className="absolute right-4 top-4 cursor-pointer rounded-xl border border-white/15 bg-white/10 p-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <DialogContent className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-neutral-100 to-neutral-50 p-6">
              <div className="space-y-5 text-sm text-black">
                <AdminDetailSection title="Booking & customer" icon={User}>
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
                        <td className={adminDetailTdLabelCompact}>Customer</td>
                        <td className={adminDetailTd}>
                          {selected.booking.customer.firstName}{' '}
                          {selected.booking.customer.lastName}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Email</td>
                        <td className={adminDetailTdNowrap} title={selected.booking.customer.email}>
                          {selected.booking.customer.email}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Phone</td>
                        <td className={adminDetailTd}>
                          {selected.booking.customer.phone || '—'}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Booking</td>
                        <td className={adminDetailTd}>{selected.booking.reference}</td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Event</td>
                        <td className={adminDetailTd}>
                          {selected.booking.eventType} · {formatUkDate(selected.booking.eventDate)}{' '}
                          · {selected.booking.venuePackage.name}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </AdminDetailSection>

                <AdminDetailSection title="Payment summary" icon={Wallet}>
                  <div className="space-y-3 p-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-3">
                        <p className="text-xs font-medium text-neutral-500">Invoice amount</p>
                        <p className="mt-1 text-lg font-bold tabular-nums text-black">
                          {formatGbp(selected.amountPence)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-3">
                        <p className="text-xs font-medium text-neutral-500">Paid</p>
                        <p className="mt-1 text-lg font-bold tabular-nums text-black">
                          {formatGbp(selected.paidAmountPence)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-3">
                        <p className="text-xs font-medium text-neutral-500">Remaining</p>
                        <p className="mt-1 text-lg font-bold tabular-nums text-black">
                          {formatGbp(selected.remainingBalancePence)}
                        </p>
                      </div>
                    </div>
                    {selected.amountPence !== selected.liveSummary.eventTotalPence ? (
                      <p className="text-xs text-neutral-500">
                        Full booking event total:{' '}
                        {formatGbp(selected.liveSummary.eventTotalPence)} · booking remaining:{' '}
                        {formatGbp(selected.liveSummary.eventRemainingPence)}
                      </p>
                    ) : null}
                  </div>
                </AdminDetailSection>

                <AdminDetailSection title="Security deposit" icon={Receipt}>
                  <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
                    {[
                      { label: 'Total', value: selected.liveSummary.depositTotalPence },
                      { label: 'Held now', value: selected.liveSummary.depositHeldPence },
                      { label: 'Returned', value: selected.liveSummary.depositReturnedPence },
                      { label: 'Deducted', value: selected.liveSummary.depositDeductedPence },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-black/10 bg-neutral-50/80 p-3"
                      >
                        <p className="text-xs font-medium text-neutral-500">{item.label}</p>
                        <p className="mt-1 text-sm font-bold tabular-nums text-black">
                          {formatGbp(item.value)}
                        </p>
                      </div>
                    ))}
                  </div>
                </AdminDetailSection>

                {canManage ? (
                  <AdminDetailSection title="PDF notes" icon={FileText}>
                    <div className="space-y-3 p-4">
                      <div className="space-y-1">
                        <Label htmlFor="inv-edit-notes" className="text-xs font-medium text-neutral-500">
                          Optional notes on PDF
                        </Label>
                        <textarea
                          id="inv-edit-notes"
                          className="min-h-24 w-full rounded-lg border border-black/15 bg-neutral-50/50 px-3 py-2 text-sm text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="gold"
                        onClick={() => void saveNotes()}
                        disabled={saving}
                      >
                        {saving ? 'Saving…' : 'Save notes'}
                      </Button>
                    </div>
                  </AdminDetailSection>
                ) : null}
              </div>
            </DialogContent>
          </>
        ) : null}
      </Dialog>

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        className={adminDialogMd}
      >
        <div className={`relative shrink-0 px-6 pb-4 pt-5 pr-14 text-white ${adminModalAccentClass}`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
            New invoice
          </p>
          <p className="mt-2 text-xl font-bold tracking-tight">Create for a booking</p>
          <p className="mt-1 text-sm text-white/70">
            PDF includes live payments, balance, and deposit.
          </p>
          <button
            type="button"
            className="absolute right-4 top-4 cursor-pointer rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
            onClick={() => setCreateOpen(false)}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DialogContent className="overflow-y-auto bg-white p-6">
          <form onSubmit={(e) => void submitCreate(e)} className="space-y-4 text-sm text-black">
            <div className="space-y-1">
              <Label htmlFor="new-inv-booking" className="text-xs font-medium text-neutral-500">
                Booking
              </Label>
              <SelectMenu
                id="new-inv-booking"
                value={form.bookingId}
                onChange={(id) => {
                  const l = ledgers.find((item) => item.bookingId === id)
                  setForm((f) => ({
                    ...f,
                    bookingId: id,
                    amount: l ? defaultAmountForType(l, f.type) : f.amount,
                  }))
                }}
                options={[
                  { value: '', label: 'Select booking' },
                  ...ledgers.map((l) => ({
                    value: l.bookingId,
                    label: `${l.customer.firstName} ${l.customer.lastName} — ${l.bookingReference} (Remaining ${formatGbp(l.eventRemainingPence)})`,
                  })),
                ]}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="new-inv-type" className="text-xs font-medium text-neutral-500">
                  Invoice type
                </Label>
                <SelectMenu
                  id="new-inv-type"
                  value={form.type}
                  onChange={(type) => {
                    const invoiceType = type as InvoiceType
                    const l = ledgers.find((item) => item.bookingId === form.bookingId)
                    setForm((f) => ({
                      ...f,
                      type: invoiceType,
                      amount: l ? defaultAmountForType(l, invoiceType) : f.amount,
                    }))
                  }}
                  options={[
                    { value: 'FULL', label: 'Full statement' },
                    { value: 'BALANCE', label: 'Remaining balance' },
                    { value: 'DEPOSIT', label: 'Security deposit' },
                  ]}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="new-inv-amount" className="text-xs font-medium text-neutral-500">
                  Amount (£)
                </Label>
                <Input
                  id="new-inv-amount"
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  required
                  className="border-black/15 text-black focus-visible:ring-black/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="new-inv-due" className="text-xs font-medium text-neutral-500">
                Due date (optional)
              </Label>
              <Input
                id="new-inv-due"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                className="border-black/15 text-black focus-visible:ring-black/20"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="new-inv-notes" className="text-xs font-medium text-neutral-500">
                Notes (optional)
              </Label>
              <textarea
                id="new-inv-notes"
                className="min-h-20 w-full rounded-lg border border-black/15 bg-neutral-50/50 px-3 py-2 text-sm text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-lg border-black/15"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="gold" disabled={creating || !form.bookingId}>
                {creating ? 'Creating…' : 'Create invoice'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete invoice?"
        description={
          deleteTarget
            ? `This will permanently delete ${deleteTarget.invoiceNumber}. Booking and payment records will not be affected.`
            : 'This will permanently delete the invoice.'
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}

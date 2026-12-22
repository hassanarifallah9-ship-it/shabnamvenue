import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import {
  CreditCard,
  Download,
  Eye,
  History,
  Plus,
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
  closeAdminPaymentLedger,
  createAdminPayment,
  deleteAdminPayment,
  fetchAdminInvoices,
  fetchPaymentLedgers,
  openAdminPaymentLedger,
  returnAdminSecurityDeposit,
  updateAdminPaymentStatus,
  type AdminInvoiceItem,
  type CustomerPaymentLedger,
  type LedgerPaymentItem,
  type PaymentMethod,
  type PaymentStatus,
  type PaymentType,
} from '@/lib/admin-api'
import { formatUkDate, ukTodayInputValue } from '@/lib/datetime'
import { formatGbp } from '@/lib/format'
import {
  adminDialogMd,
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

const METHOD_LABEL: Record<PaymentMethod, string> = {
  BACS: 'BACS transfer',
  CASH: 'Cash at venue',
  CARD_AT_VENUE: 'Card at venue',
}

const TYPE_LABEL: Record<PaymentType, string> = {
  DEPOSIT: 'Security Deposit',
  BALANCE: 'Event Payment',
  DEPOSIT_RETURN: 'Deposit Returned',
  DEPOSIT_DEDUCTION: 'Security Deduction',
  OTHER: 'Other Payment',
}

function statusVariant(status: PaymentStatus): 'gold' | 'success' | 'danger' {
  switch (status) {
    case 'VERIFIED':
      return 'success'
    case 'REJECTED':
      return 'danger'
    default:
      return 'gold'
  }
}

function invoiceSelectLabel(inv: AdminInvoiceItem) {
  return `${inv.invoiceNumber} · ${inv.booking.reference}`
}

const PAYMENT_COL = {
  booking: '7rem',
  customer: '11rem',
  total: '9.5rem',
  eventType: '10.5rem',
  records: '7.5rem',
  eventDate: '8.75rem',
  actions: '10rem',
} as const

const PAYMENT_TABLE_MIN_WIDTH = adminTableMinWidth(...Object.values(PAYMENT_COL))

const METHOD_OPTIONS = [
  { value: 'BACS', label: METHOD_LABEL.BACS },
  { value: 'CASH', label: METHOD_LABEL.CASH },
  { value: 'CARD_AT_VENUE', label: METHOD_LABEL.CARD_AT_VENUE },
] as const

export function PaymentsPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('payments:manage')

  const [ledgers, setLedgers] = useState<CustomerPaymentLedger[]>([])
  const [totals, setTotals] = useState({
    totalEventPaidPence: 0,
    totalEventRemainingPence: 0,
    totalDepositHeldPence: 0,
    totalDepositRequiredPence: 0,
    totalDepositDeductedPence: 0,
    totalSecurityFeeAfterDamagePence: 0,
    totalPendingCount: 0,
  })
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const hasLoadedOnce = useRef(false)

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<LedgerPaymentItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteLedgerTarget, setDeleteLedgerTarget] = useState<CustomerPaymentLedger | null>(null)
  const [deletingLedger, setDeletingLedger] = useState(false)

  const [startLedgerOpen, setStartLedgerOpen] = useState(false)
  const [startLedgerInvoiceId, setStartLedgerInvoiceId] = useState('')
  const [openingLedger, setOpeningLedger] = useState(false)

  const [recordPaymentOpen, setRecordPaymentOpen] = useState(false)
  const [recordPaymentScopeBookingId, setRecordPaymentScopeBookingId] = useState<string | null>(
    null
  )
  const [recordPaymentFromLedger, setRecordPaymentFromLedger] = useState(false)
  const [modalMode, setModalMode] = useState<'EVENT' | 'DEPOSIT'>('EVENT')
  const [payableInvoices, setPayableInvoices] = useState<AdminInvoiceItem[]>([])
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    invoiceId: '',
    bookingId: '',
    amount: '',
    method: 'BACS' as PaymentMethod,
    type: 'BALANCE' as PaymentType,
    paidAt: ukTodayInputValue(),
    referenceNote: '',
    notesInternal: '',
    verifyNow: true,
  })

  const [returnDepositOpen, setReturnDepositOpen] = useState(false)
  const [returningDeposit, setReturningDeposit] = useState(false)
  const [returnForm, setReturnForm] = useState({
    invoiceId: '',
    bookingId: '',
    deductionAmount: '0',
    deductionReason: '',
    method: 'BACS' as PaymentMethod,
    paidAt: ukTodayInputValue(),
    referenceNote: '',
    verifyNow: true,
  })

  const loadList = useCallback(
    async (qOverride?: string) => {
      if (hasLoadedOnce.current) setRefreshing(true)
      try {
        const data = await fetchPaymentLedgers({
          q: (qOverride ?? search).trim() || undefined,
        })
        setLedgers(data.items)
        setTotals(data.totals)
        hasLoadedOnce.current = true
      } catch {
        toast({
          title: 'Could not load customer payments',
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

  const selectedLedger = useMemo(
    () => ledgers.find((l) => l.bookingId === selectedBookingId) ?? null,
    [ledgers, selectedBookingId]
  )

  const loadPayableInvoices = async () => {
    const data = await fetchAdminInvoices({ payable: 'true' })
    setPayableInvoices(data.items)
    return data.items
  }

  const invoiceForLedger = (
    ledger: CustomerPaymentLedger,
    list: AdminInvoiceItem[]
  ): AdminInvoiceItem | undefined => {
    if (ledger.primaryInvoiceId) {
      return list.find((inv) => inv.id === ledger.primaryInvoiceId)
    }
    return list.find((inv) => inv.booking.id === ledger.bookingId)
  }

  const openCreateForLedger = async (
    ledger?: CustomerPaymentLedger,
    defaultType: PaymentType = 'BALANCE',
    mode: 'EVENT' | 'DEPOSIT' = 'EVENT'
  ) => {
    const list = await loadPayableInvoices()
    const target = ledger ?? ledgers[0]
    const inv = target ? invoiceForLedger(target, list) : list[0]
    let suggestedAmount = ''
    if (target) {
      suggestedAmount =
        defaultType === 'DEPOSIT'
          ? String(target.depositRequiredPence / 100)
          : String(target.eventRemainingPence / 100)
    } else if (inv) {
      suggestedAmount = String(inv.remainingBalancePence / 100)
    }
    setModalMode(mode)
    setRecordPaymentFromLedger(Boolean(ledger))
    setRecordPaymentScopeBookingId(ledger?.bookingId ?? target?.bookingId ?? null)
    setForm({
      invoiceId: inv?.id ?? target?.primaryInvoiceId ?? '',
      bookingId: inv?.booking.id ?? target?.bookingId ?? '',
      amount: suggestedAmount,
      method: 'BACS',
      type: defaultType === 'DEPOSIT' ? 'DEPOSIT' : 'BALANCE',
      paidAt: ukTodayInputValue(),
      referenceNote: '',
      notesInternal: '',
      verifyNow: true,
    })
    setRecordPaymentOpen(true)
  }

  const openStartLedgerModal = async () => {
    setStartLedgerInvoiceId('')
    setStartLedgerOpen(true)
    try {
      await loadPayableInvoices()
    } catch {
      toast({ title: 'Could not load invoices', variant: 'error' })
    }
  }

  const invoicesNotYetInLedger = useMemo(
    () =>
      payableInvoices.filter(
        (inv) => !ledgers.some((ledger) => ledger.bookingId === inv.booking.id)
      ),
    [payableInvoices, ledgers]
  )

  const selectedStartInvoice = useMemo(
    () => payableInvoices.find((inv) => inv.id === startLedgerInvoiceId) ?? null,
    [payableInvoices, startLedgerInvoiceId]
  )

  const recordPaymentInvoices = useMemo(() => {
    if (!recordPaymentScopeBookingId) return payableInvoices
    return payableInvoices.filter((inv) => inv.booking.id === recordPaymentScopeBookingId)
  }, [payableInvoices, recordPaymentScopeBookingId])

  const recordPaymentInvoiceOptions = useMemo(
    () => [
      { value: '', label: 'Select invoice' },
      ...recordPaymentInvoices.map((inv) => ({
        value: inv.id,
        label: invoiceSelectLabel(inv),
      })),
    ],
    [recordPaymentInvoices]
  )

  const recordPaymentInvoiceDisplay = useMemo(() => {
    if (form.invoiceId) {
      const inv = payableInvoices.find((item) => item.id === form.invoiceId)
      if (inv) return invoiceSelectLabel(inv)
    }
    if (recordPaymentScopeBookingId) {
      const ledger = ledgers.find((item) => item.bookingId === recordPaymentScopeBookingId)
      if (ledger?.primaryInvoiceNumber) {
        return `${ledger.primaryInvoiceNumber} · ${ledger.bookingReference}`
      }
      if (ledger) return ledger.bookingReference
    }
    return '—'
  }, [form.invoiceId, payableInvoices, recordPaymentScopeBookingId, ledgers])

  const closeRecordPaymentModal = useCallback(() => {
    setRecordPaymentOpen(false)
    setRecordPaymentScopeBookingId(null)
    setRecordPaymentFromLedger(false)
  }, [])

  const submitStartLedger = async (e: FormEvent) => {
    e.preventDefault()
    if (!startLedgerInvoiceId) {
      toast({ title: 'Select an invoice', variant: 'error' })
      return
    }
    setOpeningLedger(true)
    try {
      const ledger = await openAdminPaymentLedger({ invoiceId: startLedgerInvoiceId })
      toast({
        title: 'Customer added to payments',
        description: `${ledger.customer.firstName} ${ledger.customer.lastName} · ${ledger.bookingReference}`,
        variant: 'success',
      })
      setStartLedgerOpen(false)
      await loadList()
    } catch {
      toast({ title: 'Could not open payment ledger', variant: 'error' })
    } finally {
      setOpeningLedger(false)
    }
  }

  const openReturnDeposit = async (ledger: CustomerPaymentLedger) => {
    const list = await loadPayableInvoices()
    const inv = invoiceForLedger(ledger, list)
    setReturnForm({
      invoiceId: inv?.id ?? ledger.primaryInvoiceId ?? '',
      bookingId: ledger.bookingId,
      deductionAmount: '0',
      deductionReason: '',
      method: 'BACS',
      paidAt: ukTodayInputValue(),
      referenceNote: '',
      verifyNow: true,
    })
    void loadPayableInvoices()
    setReturnDepositOpen(true)
  }

  const returnAmountPreview = useMemo(() => {
    if (!selectedLedger) return 0
    const deduction = Number(returnForm.deductionAmount)
    const held = selectedLedger.depositHeldPence
    if (Number.isNaN(deduction) || deduction < 0) return held
    return Math.max(0, held - Math.round(deduction * 100))
  }, [returnForm.deductionAmount, selectedLedger])

  const submitReturnDeposit = async (e: FormEvent) => {
    e.preventDefault()
    if (!returnForm.bookingId || !returnForm.invoiceId) {
      toast({ title: 'Missing invoice / booking', variant: 'error' })
      return
    }
    const deductionAmount = Number(returnForm.deductionAmount)
    if (Number.isNaN(deductionAmount) || deductionAmount < 0) {
      toast({ title: 'Enter a valid deduction amount', variant: 'error' })
      return
    }
    setReturningDeposit(true)
    try {
      await returnAdminSecurityDeposit({
        bookingId: returnForm.bookingId,
        invoiceId: returnForm.invoiceId,
        deductionAmount,
        deductionReason: returnForm.deductionReason.trim() || undefined,
        method: returnForm.method,
        paidAt: returnForm.paidAt,
        referenceNote: returnForm.referenceNote.trim() || undefined,
        verifyNow: returnForm.verifyNow,
      })
      toast({ title: 'Deposit return recorded', variant: 'success' })
      setReturnDepositOpen(false)
      await loadList()
    } catch {
      toast({ title: 'Could not process deposit return', variant: 'error' })
    } finally {
      setReturningDeposit(false)
    }
  }

  const submitCreate = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.bookingId || !form.invoiceId) {
      toast({ title: 'Select an invoice', variant: 'error' })
      return
    }
    const amount = Number(form.amount)
    if (Number.isNaN(amount) || amount <= 0) {
      toast({ title: 'Enter a valid amount in £', variant: 'error' })
      return
    }

    setCreating(true)
    try {
      const created = await createAdminPayment({
        bookingId: form.bookingId,
        invoiceId: form.invoiceId,
        amount,
        method: form.method,
        type: form.type,
        paidAt: form.paidAt,
        referenceNote: form.referenceNote.trim() || undefined,
        notesInternal: form.notesInternal.trim() || undefined,
        verifyNow: form.verifyNow,
      })
      toast({ title: 'Payment recorded', description: created.reference, variant: 'success' })
      closeRecordPaymentModal()
      await loadList()
    } catch {
      toast({ title: 'Could not record payment', variant: 'error' })
    } finally {
      setCreating(false)
    }
  }

  const handleStatusChange = async (paymentId: string, status: PaymentStatus) => {
    setUpdatingPaymentId(paymentId)
    try {
      await updateAdminPaymentStatus(paymentId, { status })
      toast({ title: `Payment marked ${status.toLowerCase()}`, variant: 'success' })
      await loadList()
    } catch {
      toast({ title: 'Could not update payment status', variant: 'error' })
    } finally {
      setUpdatingPaymentId(null)
    }
  }

  const confirmDeletePayment = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteAdminPayment(deleteTarget.id)
      toast({ title: 'Payment deleted', description: deleteTarget.reference, variant: 'success' })
      setDeleteTarget(null)
      await loadList()
    } catch {
      toast({ title: 'Could not delete payment', variant: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const confirmDeleteLedger = async () => {
    if (!deleteLedgerTarget) return
    setDeletingLedger(true)
    try {
      const paymentCount = deleteLedgerTarget.payments.length
      await closeAdminPaymentLedger(deleteLedgerTarget.bookingId)
      if (selectedBookingId === deleteLedgerTarget.bookingId) {
        setSelectedBookingId(null)
      }
      toast({
        title: 'Removed from payments',
        description:
          paymentCount > 0
            ? `${deleteLedgerTarget.bookingReference}: ${paymentCount} transaction(s) removed. Booking and invoice kept.`
            : `${deleteLedgerTarget.bookingReference} removed from the list. Booking and invoice kept.`,
        variant: 'success',
      })
      setDeleteLedgerTarget(null)
      await loadList()
    } catch {
      toast({ title: 'Could not remove from payments', variant: 'error' })
    } finally {
      setDeletingLedger(false)
    }
  }

  const columns = useMemo<ColumnDef<CustomerPaymentLedger>[]>(
    () => [
      {
        id: 'booking',
        header: 'Booking',
        meta: {
          colWidth: PAYMENT_COL.booking,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-bold tabular-nums text-black">{row.original.bookingReference}</p>
        ),
      },
      {
        id: 'customer',
        header: 'Customer',
        meta: {
          colWidth: PAYMENT_COL.customer,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm font-medium text-black">
            {row.original.customer.firstName} {row.original.customer.lastName}
          </p>
        ),
      },
      {
        id: 'total',
        header: 'Total amount',
        meta: {
          colWidth: PAYMENT_COL.total,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm tabular-nums text-black">
            {formatGbp(row.original.eventTotalPence)}
          </p>
        ),
      },
      {
        id: 'eventType',
        header: 'Event type',
        meta: {
          colWidth: PAYMENT_COL.eventType,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-neutral-600">{row.original.eventType}</p>
        ),
      },
      {
        id: 'records',
        header: 'Transactions',
        meta: {
          colWidth: PAYMENT_COL.records,
          headerClassName: 'text-center',
        },
        cell: ({ row }) => (
          <div className="flex justify-center">
            <Badge variant="default">{row.original.payments.length}</Badge>
          </div>
        ),
      },
      {
        id: 'eventDate',
        header: 'Event date',
        meta: {
          colWidth: PAYMENT_COL.eventDate,
          cellClassName: 'whitespace-nowrap',
        },
        cell: ({ row }) => (
          <p className="text-sm text-neutral-600">{formatUkDate(row.original.eventDate)}</p>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          colWidth: PAYMENT_COL.actions,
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
              onClick={() => setSelectedBookingId(row.original.bookingId)}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
            {canManage ? (
              <button
                type="button"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 text-black transition-colors hover:bg-neutral-100"
                onClick={() => setDeleteLedgerTarget(row.original)}
                aria-label={`Remove ${row.original.bookingReference}`}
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
            <CreditCard className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Customer Payments</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Add a customer via invoice, then record deposits and event payments in their ledger.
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
              onClick={() => void openStartLedgerModal()}
            >
              <Plus className="h-4 w-4" />
              Record payment
            </Button>
          ) : null}
        </div>
      </div>

      <div className={adminStatGrid4}>
        {[
          {
            label: 'Security deductions (retained)',
            value: formatGbp(totals.totalDepositDeductedPence),
            valueClassName: 'text-danger',
          },
          {
            label: 'Event paid (verified)',
            value: formatGbp(totals.totalEventPaidPence),
            valueClassName: 'text-success',
          },
          {
            label: 'Event remaining',
            value: formatGbp(totals.totalEventRemainingPence),
            valueClassName: 'text-danger',
          },
          {
            label: 'Security deposits held',
            value: formatGbp(totals.totalDepositHeldPence),
            valueClassName: 'text-navy',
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
            <h2 className="text-base font-semibold text-black">Customer payment ledgers</h2>
            <p className="text-sm text-neutral-500">
              Open a ledger to verify payments, record transactions, or return deposit.
            </p>
          </div>
          <div className="space-y-1">
            <Label htmlFor="pay-search" className="text-xs text-neutral-500">
              Search
            </Label>
            <Input
              id="pay-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, BK-…"
              className="h-9 w-56 border-black/15 text-sm text-black focus-visible:ring-black/20"
            />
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
              data={ledgers}
              minScrollWidth={PAYMENT_TABLE_MIN_WIDTH}
              emptyTitle="No payment ledgers yet"
              emptyDescription='Use Record payment, pick an invoice, then add the customer here.'
            />
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(selectedLedger)}
        onOpenChange={(open) => {
          if (!open) setSelectedBookingId(null)
        }}
        side="right"
        className="flex h-full max-h-none max-w-[min(100%,42rem)] flex-col overflow-hidden rounded-none rounded-l-2xl shadow-[none]"
      >
        {selectedLedger ? (
          <>
            <div
              className={`relative shrink-0 rounded-tl-2xl px-5 py-3 pr-14 text-white ${adminModalAccentClass}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                    Payment ledger
                  </p>
                  <p className="truncate text-lg font-bold leading-tight tracking-tight">
                    {selectedLedger.customer.firstName} {selectedLedger.customer.lastName}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                  <p className="text-right text-xs font-bold tabular-nums text-white/85 sm:text-sm">
                    {selectedLedger.bookingReference}
                    {selectedLedger.primaryInvoiceNumber
                      ? ` · ${selectedLedger.primaryInvoiceNumber}`
                      : ''}
                  </p>
                  <Badge variant="outline" className="shrink-0 border-white/25 text-white">
                    {selectedLedger.bookingStatus}
                  </Badge>
                </div>
              </div>
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg border border-white/15 bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20"
                onClick={() => setSelectedBookingId(null)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <DialogContent className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-neutral-100 to-neutral-50 p-6">
              <div className="space-y-5 text-sm text-black">
                <AdminDetailSection title="Customer & booking" icon={User}>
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
                          {selectedLedger.customer.firstName}{' '}
                          {selectedLedger.customer.lastName}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Email</td>
                        <td className={adminDetailTdNowrap} title={selectedLedger.customer.email}>
                          {selectedLedger.customer.email || '—'}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Phone</td>
                        <td className={adminDetailTd}>
                          {selectedLedger.customer.phone || '—'}
                        </td>
                      </tr>
                      <tr>
                        <td className={adminDetailTdLabelCompact}>Event</td>
                        <td className={adminDetailTd}>
                          {selectedLedger.eventType} · {formatUkDate(selectedLedger.eventDate)} ·{' '}
                          {selectedLedger.venuePackageName}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </AdminDetailSection>

                <AdminDetailSection title="Event payment summary" icon={Wallet}>
                  <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-2.5">
                      <p className="text-xs text-muted">Total</p>
                      <p className="font-semibold text-navy">
                        {formatGbp(selectedLedger.eventTotalPence)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-black/10 bg-success/10 p-2.5">
                      <p className="text-xs text-success">Paid</p>
                      <p className="font-semibold text-success">
                        {formatGbp(selectedLedger.eventPaidPence)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-black/10 bg-danger/10 p-2.5">
                      <p className="text-xs text-danger">Remaining</p>
                      <p className="font-semibold text-danger">
                        {formatGbp(selectedLedger.eventRemainingPence)}
                      </p>
                    </div>
                  </div>
                </AdminDetailSection>

                <AdminDetailSection title="Security deposit" icon={CreditCard}>
                  <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-2.5">
                      <p className="text-xs text-muted">Total</p>
                      <p className="font-semibold text-navy">
                        {formatGbp(selectedLedger.depositRequiredPence)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-2.5">
                      <p className="text-xs text-muted">Held now</p>
                      <p className="font-semibold text-navy">
                        {formatGbp(selectedLedger.depositHeldPence)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-2.5">
                      <p className="text-xs text-muted">Returned</p>
                      <p className="font-semibold text-charcoal">
                        {formatGbp(selectedLedger.depositReturnedPence)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-black/10 bg-neutral-50/80 p-2.5">
                      <p className="text-xs text-muted">Deducted</p>
                      <p className="font-semibold text-danger">
                        {formatGbp(selectedLedger.depositDeductedPence)}
                      </p>
                    </div>
                  </div>
                </AdminDetailSection>

                {canManage ? (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="gold"
                      className="rounded-lg"
                      onClick={() => void openCreateForLedger(selectedLedger, 'BALANCE', 'EVENT')}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add event payment
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="rounded-lg border-black/15"
                      onClick={() => void openCreateForLedger(selectedLedger, 'DEPOSIT', 'DEPOSIT')}
                    >
                      Record deposit
                    </Button>
                    {selectedLedger.depositHeldPence > 0 ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="rounded-lg border-black/15"
                        onClick={() => void openReturnDeposit(selectedLedger)}
                      >
                        Return deposit
                      </Button>
                    ) : null}
                  </div>
                ) : null}

                <AdminDetailSection
                  title={`Payment history (${selectedLedger.payments.length})`}
                  icon={History}
                >
                  {selectedLedger.payments.length === 0 ? (
                    <p className="p-4 text-sm text-neutral-500">
                      No payments recorded for this customer yet.
                    </p>
                  ) : (
                    <table
                      className={cn(
                        'w-full min-w-[36rem] border-collapse text-left text-xs text-black',
                        '[&_th]:border [&_th]:border-neutral-300 [&_th]:bg-neutral-200/90 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:text-[11px] [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide',
                        '[&_td]:border [&_td]:border-neutral-300 [&_td]:bg-white [&_td]:px-2 [&_td]:py-1.5 [&_td]:text-left [&_td]:align-top [&_td]:min-w-0',
                        '[&_tbody_tr:nth-child(even)_td]:bg-neutral-50/80'
                      )}
                    >
                      <colgroup>
                        <col style={{ width: canManage ? '23%' : '26%' }} />
                        <col style={{ width: canManage ? '17%' : '19%' }} />
                        <col style={{ width: '12%' }} />
                        <col style={{ width: canManage ? '16%' : '18%' }} />
                        <col style={{ width: '14%' }} />
                        {canManage ? <col style={{ width: '18%' }} /> : null}
                      </colgroup>
                      <thead>
                        <tr>
                          <th>Reference</th>
                          <th>Type</th>
                          <th>Amount</th>
                          <th>Method</th>
                          <th>Date</th>
                          {canManage ? <th>Actions</th> : null}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedLedger.payments.map((p) => (
                          <tr key={p.id}>
                            <td className="break-words">
                              <span className="font-semibold tabular-nums">{p.reference}</span>
                              {p.referenceNote ? (
                                <p className="mt-0.5 text-[11px] text-neutral-600">
                                  Ref: {p.referenceNote}
                                </p>
                              ) : null}
                              {p.notesInternal ? (
                                <p className="mt-0.5 text-[11px] text-neutral-600">
                                  {p.type === 'DEPOSIT_DEDUCTION'
                                    ? `Damage: ${p.notesInternal}`
                                    : p.notesInternal}
                                </p>
                              ) : null}
                            </td>
                            <td className="break-words leading-snug">{TYPE_LABEL[p.type]}</td>
                            <td className="whitespace-nowrap font-medium tabular-nums">
                              {p.type === 'DEPOSIT_RETURN' || p.type === 'DEPOSIT_DEDUCTION'
                                ? '−'
                                : ''}
                              {formatGbp(p.amountPence)}
                            </td>
                            <td className="whitespace-nowrap">{METHOD_LABEL[p.method]}</td>
                            <td className="whitespace-nowrap tabular-nums">
                              {formatUkDate(p.paidAt)}
                            </td>
                            {canManage ? (
                              <td className="align-middle text-left">
                                <div className="flex flex-wrap items-center gap-1">
                                  {p.status === 'PENDING' ? (
                                    <>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="gold"
                                        className="h-7 rounded px-2 text-xs"
                                        disabled={updatingPaymentId === p.id}
                                        onClick={() => void handleStatusChange(p.id, 'VERIFIED')}
                                      >
                                        Verify
                                      </Button>
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="danger"
                                        className="h-7 rounded px-2 text-xs"
                                        disabled={updatingPaymentId === p.id}
                                        onClick={() => void handleStatusChange(p.id, 'REJECTED')}
                                      >
                                        Reject
                                      </Button>
                                    </>
                                  ) : null}
                                  {p.status === 'VERIFIED' && p.receiptNumber ? (
                                    <a
                                      href={`/api/payments/${p.id}/receipt/pdf`}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-7 w-7 rounded border-black/20 p-0"
                                      >
                                        <Download className="h-3.5 w-3.5" />
                                      </Button>
                                    </a>
                                  ) : null}
                                  <button
                                    type="button"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-black hover:bg-neutral-100"
                                    onClick={() => setDeleteTarget(p)}
                                    aria-label={`Delete ${p.reference}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            ) : null}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </AdminDetailSection>
              </div>
            </DialogContent>
          </>
        ) : null}
      </Dialog>

      <Dialog
        open={startLedgerOpen}
        onOpenChange={setStartLedgerOpen}
        className={adminDialogMd}
      >
        <div className={`relative shrink-0 px-6 pb-4 pt-5 pr-14 text-white ${adminModalAccentClass}`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
            Record payment
          </p>
          <p className="mt-2 text-xl font-bold tracking-tight">Add to payment ledger</p>
          <p className="mt-1 text-sm text-white/70">
            Pick an invoice — the customer is added here for deposits and event payments.
          </p>
          <button
            type="button"
            className="absolute right-4 top-4 rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
            onClick={() => setStartLedgerOpen(false)}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DialogContent className="overflow-y-auto bg-white p-6">
          <form onSubmit={(e) => void submitStartLedger(e)} className="space-y-4 text-sm text-black">
            <div className="space-y-1">
              <Label htmlFor="start-ledger-invoice" className="text-xs font-medium text-neutral-500">
                Invoice
              </Label>
              <SelectMenu
                id="start-ledger-invoice"
                value={startLedgerInvoiceId}
                onChange={setStartLedgerInvoiceId}
                options={[
                  { value: '', label: 'Select invoice' },
                  ...invoicesNotYetInLedger.map((inv) => ({
                    value: inv.id,
                    label: `${inv.invoiceNumber} · ${inv.booking.reference}`,
                  })),
                ]}
              />
              {payableInvoices.length > 0 && invoicesNotYetInLedger.length === 0 ? (
                <p className="text-xs text-neutral-500">
                  All payable invoices already have a ledger. Open one from the table below.
                </p>
              ) : null}
            </div>

            {selectedStartInvoice ? (
              <AdminDetailSection title="Invoice & customer" icon={User}>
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
                      <td className={adminDetailTdLabelCompact}>Invoice</td>
                      <td className={adminDetailTdNowrap}>
                        <span className="font-bold tabular-nums">
                          {selectedStartInvoice.invoiceNumber}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className={adminDetailTdLabelCompact}>Customer</td>
                      <td className={adminDetailTd}>
                        {selectedStartInvoice.booking.customer.firstName}{' '}
                        {selectedStartInvoice.booking.customer.lastName}
                      </td>
                    </tr>
                    <tr>
                      <td className={adminDetailTdLabelCompact}>Email</td>
                      <td
                        className={adminDetailTdNowrap}
                        title={selectedStartInvoice.booking.customer.email}
                      >
                        {selectedStartInvoice.booking.customer.email}
                      </td>
                    </tr>
                    <tr>
                      <td className={adminDetailTdLabelCompact}>Booking</td>
                      <td className={adminDetailTd}>
                        <span className="font-bold tabular-nums">
                          {selectedStartInvoice.booking.reference}
                        </span>
                        <span className="text-neutral-500"> · </span>
                        {selectedStartInvoice.booking.eventType}
                      </td>
                    </tr>
                    <tr>
                      <td className={adminDetailTdLabelCompact}>Total</td>
                      <td className={adminDetailTd}>
                        <span className="font-semibold tabular-nums text-black">
                          {formatGbp(selectedStartInvoice.booking.totalAmountPence)}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className={adminDetailTdLabelCompact}>Security</td>
                      <td className={adminDetailTd}>
                        <span className="font-semibold tabular-nums text-navy">
                          {formatGbp(selectedStartInvoice.booking.depositAmountPence)}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </AdminDetailSection>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-lg border-black/15"
                onClick={() => setStartLedgerOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="gold" disabled={openingLedger || !startLedgerInvoiceId}>
                {openingLedger ? 'Adding…' : 'Add to payment ledger'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={recordPaymentOpen}
        onOpenChange={(open) => {
          if (open) setRecordPaymentOpen(true)
          else closeRecordPaymentModal()
        }}
        className={adminDialogMd}
      >
        <div className={`relative shrink-0 px-6 pb-4 pt-5 pr-14 text-white ${adminModalAccentClass}`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
            Record transaction
          </p>
          <p className="mt-2 text-xl font-bold tracking-tight">Log payment</p>
          <p className="mt-1 text-sm text-white/70">
            Security deposit or event payment on the customer invoice.
          </p>
          <button
            type="button"
            className="absolute right-4 top-4 rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
            onClick={() => closeRecordPaymentModal()}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DialogContent className="overflow-y-auto bg-white p-6">
          <form onSubmit={(e) => void submitCreate(e)} className="space-y-4 text-sm text-black">
            <div className="space-y-1">
              <Label htmlFor="new-pay-invoice" className="text-xs font-medium text-neutral-500">
                Invoice
              </Label>
              {recordPaymentFromLedger ? (
                <div
                  id="new-pay-invoice"
                  className="rounded-lg border border-black/15 bg-neutral-50/80 px-3 py-2.5"
                >
                  <p className="text-sm font-bold tabular-nums text-black">
                    {recordPaymentInvoiceDisplay}
                  </p>
                </div>
              ) : (
                <SelectMenu
                  id="new-pay-invoice"
                  value={form.invoiceId}
                  onChange={(invoiceId) => {
                    const inv = payableInvoices.find((item) => item.id === invoiceId)
                    const l = inv ? ledgers.find((item) => item.bookingId === inv.booking.id) : null
                    setForm((f) => ({
                      ...f,
                      invoiceId,
                      bookingId: inv?.booking.id ?? '',
                      amount: inv
                        ? String(
                            (f.type === 'DEPOSIT'
                              ? inv.booking.depositAmountPence
                              : inv.remainingBalancePence) / 100
                          )
                        : l
                          ? String(
                              (f.type === 'DEPOSIT'
                                ? l.depositRequiredPence
                                : l.eventRemainingPence) / 100
                            )
                          : f.amount,
                    }))
                  }}
                  options={recordPaymentInvoiceOptions}
                />
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="new-pay-type" className="text-xs font-medium text-neutral-500">
                  Payment type
                </Label>
                <SelectMenu
                  id="new-pay-type"
                  value={form.type}
                  onChange={(type) => {
                    const paymentType = type as PaymentType
                    const inv = payableInvoices.find((item) => item.id === form.invoiceId)
                    const l = ledgers.find((item) => item.bookingId === form.bookingId)
                    setForm((f) => ({
                      ...f,
                      type: paymentType,
                      amount: inv
                        ? String(
                            (paymentType === 'DEPOSIT'
                              ? inv.booking.depositAmountPence
                              : inv.remainingBalancePence) / 100
                          )
                        : l
                          ? String(
                              (paymentType === 'DEPOSIT'
                                ? l.depositRequiredPence
                                : l.eventRemainingPence) / 100
                            )
                          : f.amount,
                    }))
                  }}
                  options={
                    modalMode === 'EVENT'
                      ? [
                          { value: 'BALANCE', label: 'Event Payment' },
                          { value: 'OTHER', label: 'Other' },
                        ]
                      : [{ value: 'DEPOSIT', label: 'Security Deposit' }]
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="new-pay-amount" className="text-xs font-medium text-neutral-500">
                  Amount (£)
                </Label>
                <Input
                  id="new-pay-amount"
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  required
                  className="border-black/15 focus-visible:ring-black/20"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="new-pay-method" className="text-xs font-medium text-neutral-500">
                  Method
                </Label>
                <SelectMenu
                  id="new-pay-method"
                  value={form.method}
                  onChange={(method) =>
                    setForm((f) => ({ ...f, method: method as PaymentMethod }))
                  }
                  options={[...METHOD_OPTIONS]}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="new-pay-date" className="text-xs font-medium text-neutral-500">
                  Date
                </Label>
                <Input
                  id="new-pay-date"
                  type="date"
                  value={form.paidAt}
                  onChange={(e) => setForm((f) => ({ ...f, paidAt: e.target.value }))}
                  required
                  className="border-black/15 focus-visible:ring-black/20"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="new-pay-ref" className="text-xs font-medium text-neutral-500">
                Bank / receipt reference (optional)
              </Label>
              <Input
                id="new-pay-ref"
                value={form.referenceNote}
                onChange={(e) => setForm((f) => ({ ...f, referenceNote: e.target.value }))}
                placeholder="e.g. BACS ref or receipt #"
                className="border-black/15 focus-visible:ring-black/20"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.verifyNow}
                onChange={(e) => setForm((f) => ({ ...f, verifyNow: e.target.checked }))}
              />
              <span>Mark as verified immediately</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-lg border-black/15"
                onClick={() => closeRecordPaymentModal()}
              >
                Cancel
              </Button>
              <Button type="submit" variant="gold" disabled={creating || !form.invoiceId}>
                {creating ? 'Saving…' : 'Save transaction'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={returnDepositOpen}
        onOpenChange={setReturnDepositOpen}
        className={adminDialogMd}
      >
        <div className={`relative shrink-0 px-6 pb-4 pt-5 pr-14 text-white ${adminModalAccentClass}`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
            Return deposit
          </p>
          <p className="mt-2 text-xl font-bold tracking-tight">Security deposit return</p>
          <p className="mt-1 text-sm text-white/70">
            Optional deduction first — remainder is returned to the customer.
          </p>
          <button
            type="button"
            className="absolute right-4 top-4 rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/20"
            onClick={() => setReturnDepositOpen(false)}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <DialogContent className="overflow-y-auto bg-white p-6">
          <form onSubmit={(e) => void submitReturnDeposit(e)} className="space-y-4 text-sm text-black">
            <div className="space-y-1">
              <Label htmlFor="return-deduction" className="text-xs font-medium text-neutral-500">
                Damage / fee deduction (£)
              </Label>
              <Input
                id="return-deduction"
                type="number"
                min={0}
                step="0.01"
                value={returnForm.deductionAmount}
                onChange={(e) =>
                  setReturnForm((f) => ({ ...f, deductionAmount: e.target.value }))
                }
                className="border-black/15 focus-visible:ring-black/20"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="return-reason" className="text-xs font-medium text-neutral-500">
                Deduction reason (optional)
              </Label>
              <Input
                id="return-reason"
                value={returnForm.deductionReason}
                onChange={(e) =>
                  setReturnForm((f) => ({ ...f, deductionReason: e.target.value }))
                }
                placeholder="e.g. broken chair"
                className="border-black/15 focus-visible:ring-black/20"
              />
            </div>
            <p className="rounded-xl border border-black/10 bg-neutral-50/80 px-3 py-2 text-sm">
              Amount to return:{' '}
              <span className="font-semibold text-navy">{formatGbp(returnAmountPreview)}</span>
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="return-method" className="text-xs font-medium text-neutral-500">
                  Method
                </Label>
                <SelectMenu
                  id="return-method"
                  value={returnForm.method}
                  onChange={(method) =>
                    setReturnForm((f) => ({ ...f, method: method as PaymentMethod }))
                  }
                  options={[...METHOD_OPTIONS]}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="return-date" className="text-xs font-medium text-neutral-500">
                  Date
                </Label>
                <Input
                  id="return-date"
                  type="date"
                  value={returnForm.paidAt}
                  onChange={(e) => setReturnForm((f) => ({ ...f, paidAt: e.target.value }))}
                  required
                  className="border-black/15 focus-visible:ring-black/20"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-lg border-black/15"
                onClick={() => setReturnDepositOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="gold" disabled={returningDeposit}>
                {returningDeposit ? 'Saving…' : 'Submit return'}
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
        title="Delete payment record?"
        description={
          deleteTarget
            ? `This will permanently delete ${deleteTarget.reference} (${formatGbp(deleteTarget.amountPence)}). Paid & Remaining balances will recalculate automatically.`
            : 'This will permanently delete the payment record.'
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={() => void confirmDeletePayment()}
      />

      <ConfirmDialog
        open={Boolean(deleteLedgerTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteLedgerTarget(null)
        }}
        title="Remove from payment list?"
        description={
          deleteLedgerTarget
            ? deleteLedgerTarget.payments.length > 0
              ? `Remove ${deleteLedgerTarget.customer.firstName} ${deleteLedgerTarget.customer.lastName} (${deleteLedgerTarget.bookingReference}) from Customer Payments and delete ${deleteLedgerTarget.payments.length} transaction record(s) on this ledger. The booking and invoice stay in the system.`
              : `Remove ${deleteLedgerTarget.customer.firstName} ${deleteLedgerTarget.customer.lastName} (${deleteLedgerTarget.bookingReference}) from Customer Payments. The booking and invoice stay in the system.`
            : 'Remove this row from Customer Payments. Booking and invoice are not deleted.'
        }
        confirmLabel="Remove"
        variant="danger"
        loading={deletingLedger}
        onConfirm={() => void confirmDeleteLedger()}
      />
    </div>
  )
}

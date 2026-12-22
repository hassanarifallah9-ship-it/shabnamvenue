import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Eye, Package, Pencil, Plus, RefreshCw, Trash2, X } from 'lucide-react'
import {
  AdminDetailSection,
  adminDetailRowLast,
  adminDetailTable,
  adminDetailTd,
  adminDetailTdLabel,
  adminDetailTh,
  adminModalAccentClass,
} from '@/components/admin/admin-detail-modal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/contexts/auth-context'
import { cn } from '@/lib/utils'
import {
  fetchAdminPackages,
  updateAdminPackage,
  type AdminVenuePackage,
} from '@/lib/admin-api'
import { formatGbp } from '@/lib/format'
import {
  adminDialogXl,
  adminPage,
  adminPageHeader,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminStatGrid4,
} from '@/lib/admin-page-shell'

type InclusionEdit = {
  key: string
  id?: string
  label: string
  isIncluded: boolean
}

function newInclusionKey() {
  return `new-${crypto.randomUUID()}`
}

export function PackagesPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('packages:manage')

  const [packages, setPackages] = useState<AdminVenuePackage[]>([])
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [selected, setSelected] = useState<AdminVenuePackage | null>(null)
  const hasLoadedOnce = useRef(false)

  const [name, setName] = useState('')
  const [tagline, setTagline] = useState('')
  const [description, setDescription] = useState('')
  const [pricePounds, setPricePounds] = useState('')
  const [capacityMin, setCapacityMin] = useState('1')
  const [capacityMax, setCapacityMax] = useState('100')
  const [isActive, setIsActive] = useState(true)
  const [isFeatured, setIsFeatured] = useState(false)
  const [inclusionEdits, setInclusionEdits] = useState<InclusionEdit[]>([])
  const [saving, setSaving] = useState(false)

  const loadPackages = useCallback(async () => {
    if (hasLoadedOnce.current) setRefreshing(true)
    try {
      const data = await fetchAdminPackages()
      setPackages(data)
      hasLoadedOnce.current = true
    } catch {
      toast({
        title: 'Could not load packages',
        description: 'Please refresh and try again.',
        variant: 'error',
      })
    } finally {
      setInitialLoading(false)
      setRefreshing(false)
    }
  }, [toast])

  useEffect(() => {
    void loadPackages()
  }, [loadPackages])

  const openPackage = (pkg: AdminVenuePackage) => {
    setSelected(pkg)
    setName(pkg.name)
    setTagline(pkg.tagline ?? '')
    setDescription(pkg.description ?? '')
    setPricePounds(pkg.pricePence == null ? '' : String(pkg.pricePence / 100))
    setCapacityMin(String(pkg.capacityMin))
    setCapacityMax(String(pkg.capacityMax))
    setIsActive(pkg.isActive)
    setIsFeatured(pkg.isFeatured)
    setInclusionEdits(
      pkg.inclusions.map((inc) => ({
        key: inc.id,
        id: inc.id,
        label: inc.label,
        isIncluded: inc.isIncluded,
      }))
    )
  }

  const savePackage = async () => {
    if (!selected) return
    const trimmedPrice = pricePounds.trim()
    let pricePence: number | null = null
    if (trimmedPrice !== '') {
      const parsed = Number(trimmedPrice)
      if (Number.isNaN(parsed) || parsed < 0) {
        toast({ title: 'Enter a valid price in £ or leave blank', variant: 'error' })
        return
      }
      pricePence = Math.round(parsed * 100)
    }

    const minCap = Number(capacityMin)
    const maxCap = Number(capacityMax)
    if (!Number.isInteger(minCap) || !Number.isInteger(maxCap) || minCap < 1 || maxCap < minCap) {
      toast({ title: 'Check guest capacity min/max values', variant: 'error' })
      return
    }

    if (inclusionEdits.some((row) => !row.label.trim())) {
      toast({ title: 'Every inclusion needs a label', variant: 'error' })
      return
    }

    setSaving(true)
    try {
      const updated = await updateAdminPackage(selected.id, {
        name: name.trim(),
        tagline: tagline.trim() || null,
        description: description.trim() || null,
        pricePence,
        capacityMin: minCap,
        capacityMax: maxCap,
        isActive,
        isFeatured,
        inclusions: inclusionEdits.map((row, index) => ({
          ...(row.id ? { id: row.id } : {}),
          label: row.label.trim(),
          isIncluded: row.isIncluded,
          sortOrder: index,
        })),
      })
      setPackages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      toast({ title: 'Package updated', variant: 'success' })
      setSelected(null)
    } catch {
      toast({ title: 'Update failed', description: 'Could not save package.', variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const stats = useMemo(() => {
    const activeCount = packages.filter((p) => p.isActive).length
    const totalBookings = packages.reduce((acc, p) => acc + p._count.bookings, 0)
    const totalEnquiries = packages.reduce((acc, p) => acc + p._count.enquiries, 0)
    return { activeCount, totalBookings, totalEnquiries }
  }, [packages])

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Venue Packages</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Active venue hire packages. Changes here update the public packages page and enquiry form.
          </p>
        </div>
        <Button
          type="button"
          variant="gold"
          size="sm"
          className="w-full rounded-lg px-3.5 sm:w-auto"
          onClick={() => void loadPackages()}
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
          { label: 'Total packages', value: packages.length },
          { label: 'Active', value: stats.activeCount },
          { label: 'Linked bookings', value: stats.totalBookings },
          { label: 'Linked enquiries', value: stats.totalEnquiries },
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
        <div className="mb-4 min-w-0">
          <h2 className="text-base font-semibold text-black">All venue packages</h2>
          <p className="text-sm text-neutral-500">
            Open a package to view details or edit website settings.
          </p>
        </div>

        {initialLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-56 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div
            className={cn(
              'grid auto-rows-fr gap-4 md:grid-cols-2',
              refreshing && 'pointer-events-none opacity-70'
            )}
          >
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className="flex h-full min-h-0 flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm ring-1 ring-black/[0.04]"
              >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-black">{pkg.name}</h3>
                      <Badge variant="outline" className="border-black/15 text-black">
                        {pkg.code}
                      </Badge>
                    </div>
                    <p className="mt-1 min-h-10 text-sm leading-snug text-neutral-500 line-clamp-2">
                      {pkg.tagline ?? '\u00A0'}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                    {pkg.isFeatured ? <Badge variant="gold">Featured</Badge> : null}
                    <Badge variant={pkg.isActive ? 'success' : 'muted'}>
                      {pkg.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 rounded-xl border border-black/10 bg-neutral-50/80 p-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                      Hire price
                    </p>
                    <p className="mt-0.5 text-lg font-bold tabular-nums text-black">
                      {pkg.pricePence == null ? 'Contact for pricing' : formatGbp(pkg.pricePence)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                      Guest capacity
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-black">
                      {pkg.capacityMin} – {pkg.capacityMax} guests
                    </p>
                  </div>
                </div>

                <p className="mt-3 min-h-[4.5rem] line-clamp-3 text-sm leading-relaxed text-neutral-600">
                  {pkg.description ?? '\u00A0'}
                </p>

                <ul className="mt-3 min-h-[7.25rem] flex-1 space-y-1.5 text-sm text-black">
                  {pkg.inclusions.slice(0, 4).map((inc) => (
                    <li key={inc.id} className="flex items-start gap-2">
                      {inc.isIncluded ? (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black" />
                      ) : (
                        <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400" />
                      )}
                      <span
                        className={cn(!inc.isIncluded && 'text-neutral-400 line-through')}
                      >
                        {inc.label}
                      </span>
                    </li>
                  ))}
                  {pkg.inclusions.length > 4 ? (
                    <li className="text-xs text-neutral-500">
                      +{pkg.inclusions.length - 4} more inclusions
                    </li>
                  ) : null}
                </ul>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/10 pt-4">
                  <p className="min-w-0 text-xs text-neutral-500">
                    {pkg._count.bookings} booking(s) · {pkg._count.enquiries} enquiry(s)
                  </p>
                  <Button
                    type="button"
                    variant="gold"
                    size="sm"
                    className="shrink-0 rounded-lg"
                    onClick={() => openPackage(pkg)}
                  >
                    {canManage ? (
                      <Pencil className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    {canManage ? 'View / Edit' : 'View'}
                  </Button>
                </div>
              </article>
            ))}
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
                Package details
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight">{selected.name}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-white/25 bg-white/10 text-white">
                  {selected.code}
                </Badge>
                {isFeatured ? (
                  <Badge variant="gold" className="border-white/20">
                    Featured
                  </Badge>
                ) : null}
                <Badge variant={isActive ? 'success' : 'muted'} className="border-white/20">
                  {isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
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
                <AdminDetailSection title="Website settings" icon={Package}>
                  <div className="space-y-4 p-4">
                    <div className="space-y-1">
                      <Label htmlFor="pkg-name" className="text-xs font-medium text-neutral-500">
                        Package name
                      </Label>
                      <Input
                        id="pkg-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={!canManage}
                        className="border-black/15 text-sm text-black focus-visible:ring-black/20"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="pkg-tagline" className="text-xs font-medium text-neutral-500">
                        Tagline
                      </Label>
                      <Input
                        id="pkg-tagline"
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        disabled={!canManage}
                        className="border-black/15 text-sm text-black focus-visible:ring-black/20"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="space-y-1">
                        <Label htmlFor="pkg-price" className="text-xs font-medium text-neutral-500">
                          Price (£)
                        </Label>
                        <Input
                          id="pkg-price"
                          type="number"
                          min={0}
                          step="0.01"
                          placeholder="Contact"
                          value={pricePounds}
                          onChange={(e) => setPricePounds(e.target.value)}
                          disabled={!canManage}
                          className="border-black/15 text-sm text-black focus-visible:ring-black/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="pkg-min" className="text-xs font-medium text-neutral-500">
                          Min guests
                        </Label>
                        <Input
                          id="pkg-min"
                          type="number"
                          min={1}
                          value={capacityMin}
                          onChange={(e) => setCapacityMin(e.target.value)}
                          disabled={!canManage}
                          className="border-black/15 text-sm text-black focus-visible:ring-black/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="pkg-max" className="text-xs font-medium text-neutral-500">
                          Max guests
                        </Label>
                        <Input
                          id="pkg-max"
                          type="number"
                          min={1}
                          value={capacityMax}
                          onChange={(e) => setCapacityMax(e.target.value)}
                          disabled={!canManage}
                          className="border-black/15 text-sm text-black focus-visible:ring-black/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="pkg-desc" className="text-xs font-medium text-neutral-500">
                        Description
                      </Label>
                      <textarea
                        id="pkg-desc"
                        className="min-h-24 w-full rounded-lg border border-black/15 bg-neutral-50/50 px-3 py-2 text-sm text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={!canManage}
                      />
                    </div>

                    <div className="flex flex-wrap gap-5 pt-1 text-sm">
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => setIsActive(e.target.checked)}
                          disabled={!canManage}
                          className="rounded border-black/20"
                        />
                        <span>Active on website</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isFeatured}
                          onChange={(e) => setIsFeatured(e.target.checked)}
                          disabled={!canManage}
                          className="rounded border-black/20"
                        />
                        <span>Featured badge</span>
                      </label>
                    </div>
                  </div>
                </AdminDetailSection>

                <AdminDetailSection title="Inclusions" icon={Check}>
                  {canManage ? (
                    <>
                      <table className={`${adminDetailTable} ${adminDetailRowLast} text-sm`}>
                        <colgroup>
                          <col />
                          <col className="w-[5.25rem]" />
                          <col className="w-[3.25rem]" />
                        </colgroup>
                        <thead>
                          <tr>
                            <th className={adminDetailTh}>Item</th>
                            <th className={`${adminDetailTh} text-center`}>Included</th>
                            <th className={`${adminDetailTh} px-2 text-center`} aria-hidden>
                              <span className="sr-only">Remove</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {inclusionEdits.map((row, index) => (
                            <tr
                              key={row.key}
                              className={index % 2 === 1 ? 'bg-neutral-50/60' : undefined}
                            >
                              <td className="border-b border-black/10 px-3 py-2.5 align-middle">
                                <Input
                                  value={row.label}
                                  onChange={(e) =>
                                    setInclusionEdits((prev) =>
                                      prev.map((r) =>
                                        r.key === row.key ? { ...r, label: e.target.value } : r
                                      )
                                    )
                                  }
                                  className="h-9 w-full min-w-0 border-black/15 bg-white text-sm text-black focus-visible:ring-black/20"
                                  placeholder="Inclusion label"
                                />
                              </td>
                              <td className="border-b border-black/10 px-2 py-2.5 text-center align-middle">
                                <label className="inline-flex cursor-pointer flex-col items-center gap-1">
                                  <input
                                    type="checkbox"
                                    checked={row.isIncluded}
                                    onChange={(e) =>
                                      setInclusionEdits((prev) =>
                                        prev.map((r) =>
                                          r.key === row.key
                                            ? { ...r, isIncluded: e.target.checked }
                                            : r
                                        )
                                      )
                                    }
                                    className="h-4 w-4 rounded border-black/20 accent-gold"
                                  />
                                  <span className="text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                                    {row.isIncluded ? 'Yes' : 'No'}
                                  </span>
                                </label>
                              </td>
                              <td className="border-b border-black/10 px-2 py-2.5 text-center align-middle">
                                <button
                                  type="button"
                                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black"
                                  onClick={() =>
                                    setInclusionEdits((prev) =>
                                      prev.filter((r) => r.key !== row.key)
                                    )
                                  }
                                  aria-label="Remove inclusion"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {inclusionEdits.length === 0 ? (
                        <p className="border-t border-black/10 px-4 py-3 text-sm text-neutral-500">
                          No inclusions yet. Add one below.
                        </p>
                      ) : null}
                      <div className="border-t border-black/10 bg-neutral-50/50 px-3 py-3">
                        <button
                          type="button"
                          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-black/20 bg-white px-3 text-sm font-medium text-black transition-colors hover:border-gold/50 hover:bg-gold/5 sm:w-auto"
                          onClick={() =>
                            setInclusionEdits((prev) => [
                              ...prev,
                              {
                                key: newInclusionKey(),
                                label: '',
                                isIncluded: true,
                              },
                            ])
                          }
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add inclusion
                        </button>
                      </div>
                    </>
                  ) : inclusionEdits.length > 0 ? (
                    <table className={`${adminDetailTable} ${adminDetailRowLast}`}>
                      <thead>
                        <tr>
                          <th className={adminDetailTh}>Item</th>
                          <th className={adminDetailTh}>Included</th>
                        </tr>
                      </thead>
                      <tbody>
                        {inclusionEdits.map((inc) => (
                          <tr key={inc.key}>
                            <td className={adminDetailTdLabel}>
                              <span className="normal-case tracking-normal text-sm font-medium text-black">
                                {inc.label}
                              </span>
                            </td>
                            <td className={adminDetailTd}>
                              {inc.isIncluded ? 'Yes' : 'No'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="p-4 text-sm text-neutral-500">No inclusions listed.</p>
                  )}
                </AdminDetailSection>

                {canManage ? (
                  <div className="flex justify-end border-t border-black/10 pt-2">
                    <Button
                      type="button"
                      variant="gold"
                      onClick={() => void savePackage()}
                      disabled={saving}
                    >
                      {saving ? 'Saving…' : 'Save changes'}
                    </Button>
                  </div>
                ) : null}
              </div>
            </DialogContent>
          </>
        ) : null}
      </Dialog>
    </div>
  )
}
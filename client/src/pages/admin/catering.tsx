import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Eye, Pencil, Plus, RefreshCw, Trash2, UtensilsCrossed, X } from 'lucide-react'
import {
  AdminDetailSection,
  adminDetailRowLast,
  adminDetailTable,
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
  fetchAdminCatering,
  updateAdminCateringPackage,
  type AdminCateringCatalog,
  type AdminCateringPackage,
} from '@/lib/admin-api'
import { formatGbp } from '@/lib/format'
import {
  adminDialogXl,
  adminPage,
  adminPageHeader,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminStatGrid3,
} from '@/lib/admin-page-shell'

function splitPackageCopy(description: string | null): { summary: string; inclusions: string[] } {
  if (!description) return { summary: '', inclusions: [] }
  const lines = description
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const inclusions = lines
    .filter((line) => line.startsWith('•') || line.startsWith('-'))
    .map((line) => line.replace(/^[•\-]\s*/, ''))
  const summary = lines.find((line) => !line.startsWith('•') && !line.startsWith('-')) ?? ''
  return { summary, inclusions }
}

type InclusionEdit = { key: string; text: string }

function newInclusionKey() {
  return `inc-${crypto.randomUUID()}`
}

function buildPackageDescription(summary: string, inclusionLines: string[]): string | null {
  const parts: string[] = []
  const summaryTrim = summary.trim()
  if (summaryTrim) parts.push(summaryTrim)
  for (const line of inclusionLines) {
    const trimmed = line.trim()
    if (trimmed) parts.push(`• ${trimmed}`)
  }
  return parts.length > 0 ? parts.join('\n') : null
}

export function CateringPage() {
  const { toast } = useToast()
  const { hasPermission } = useAuth()
  const canManage = hasPermission('catering:manage')

  const [catalog, setCatalog] = useState<AdminCateringCatalog | null>(null)
  const [initialLoading, setInitialLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const hasLoadedOnce = useRef(false)
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('')
  const [dishSearch, setDishSearch] = useState('')

  const [selectedPkg, setSelectedPkg] = useState<AdminCateringPackage | null>(null)
  const [pkgName, setPkgName] = useState('')
  const [pkgPricePounds, setPkgPricePounds] = useState('')
  const [pkgSummary, setPkgSummary] = useState('')
  const [inclusionEdits, setInclusionEdits] = useState<InclusionEdit[]>([])
  const [pkgActive, setPkgActive] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadCatering = useCallback(async () => {
    if (hasLoadedOnce.current) setRefreshing(true)
    try {
      const data = await fetchAdminCatering()
      setCatalog(data)
      setActiveCategorySlug((prev) => prev || data.menuCategories[0]?.slug || '')
      hasLoadedOnce.current = true
    } catch {
      toast({
        title: 'Could not load catering menu',
        description: 'Please refresh and try again.',
        variant: 'error',
      })
    } finally {
      setInitialLoading(false)
      setRefreshing(false)
    }
  }, [toast])

  useEffect(() => {
    void loadCatering()
  }, [loadCatering])

  const openPackage = (pkg: AdminCateringPackage) => {
    const { summary, inclusions } = splitPackageCopy(pkg.description)
    setSelectedPkg(pkg)
    setPkgName(pkg.name)
    setPkgPricePounds(pkg.code === 'CUSTOM' ? '' : String(pkg.pricePence / 100))
    setPkgSummary(summary)
    setInclusionEdits(
      inclusions.map((text) => ({
        key: newInclusionKey(),
        text,
      }))
    )
    setPkgActive(pkg.isActive)
  }

  const savePackage = async () => {
    if (!selectedPkg) return
    const isCustom = selectedPkg.code === 'CUSTOM'
    const parsedPrice = Number(pkgPricePounds)
    if (!isCustom && (Number.isNaN(parsedPrice) || parsedPrice < 0)) {
      toast({ title: 'Enter a valid price per person in £', variant: 'error' })
      return
    }

    if (inclusionEdits.some((row) => !row.text.trim())) {
      toast({ title: 'Fill every inclusion or remove empty rows', variant: 'error' })
      return
    }

    const description = buildPackageDescription(
      pkgSummary,
      inclusionEdits.map((row) => row.text)
    )

    setSaving(true)
    try {
      const updated = await updateAdminCateringPackage(selectedPkg.id, {
        name: pkgName.trim(),
        description,
        pricePence: isCustom ? 0 : Math.round(parsedPrice * 100),
        isActive: pkgActive,
      })
      setCatalog((prev) =>
        prev
          ? {
              ...prev,
              cateringPackages: prev.cateringPackages.map((p) =>
                p.id === updated.id ? updated : p
              ),
            }
          : prev
      )
      toast({ title: 'Food package updated', variant: 'success' })
      setSelectedPkg(null)
    } catch {
      toast({ title: 'Update failed', description: 'Could not save food package.', variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const totalDishes = useMemo(
    () => catalog?.menuCategories.reduce((acc, cat) => acc + cat.items.length, 0) ?? 0,
    [catalog]
  )

  const selectedCategory = useMemo(() => {
    if (!catalog) return null
    return (
      catalog.menuCategories.find((c) => c.slug === activeCategorySlug) ??
      catalog.menuCategories[0] ??
      null
    )
  }, [catalog, activeCategorySlug])

  const filteredItems = useMemo(() => {
    if (!selectedCategory) return []
    const q = dishSearch.trim().toLowerCase()
    if (!q) return selectedCategory.items
    return selectedCategory.items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false)
    )
  }, [selectedCategory, dishSearch])

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="h-5 w-5 shrink-0 text-black" />
            <h1 className={adminPageTitle}>Catering Menu</h1>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Food packages and dish catalogue for the website and booking food selections. Alcohol is
            strictly prohibited at Shabnam Venue.
          </p>
        </div>
        <Button
          type="button"
          variant="gold"
          size="sm"
          className="w-full shrink-0 rounded-lg px-3.5 sm:w-auto"
          onClick={() => void loadCatering()}
          disabled={initialLoading || refreshing}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing || initialLoading ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      <div className={adminStatGrid3}>
        {[
          { label: 'Food packages', value: catalog?.cateringPackages.length ?? 0 },
          { label: 'Menu categories', value: catalog?.menuCategories.length ?? 0 },
          { label: 'Total dishes', value: totalDishes },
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
        <div className="mb-4 rounded-xl border border-black/10 bg-neutral-50 px-4 py-2.5">
          <h2 className="text-base font-semibold text-black">Food packages (per person)</h2>
          <p className="text-sm text-neutral-500">
            Course limits are enforced automatically when staff create bookings.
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
            {catalog?.cateringPackages.map((pkg) => {
              const { summary, inclusions } = splitPackageCopy(pkg.description)
              const isCustom = pkg.code === 'CUSTOM'
              return (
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
                        {summary || '\u00A0'}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      {isCustom ? (
                        <p className="text-sm font-semibold text-black">Price on booking</p>
                      ) : (
                        <>
                          <p className="text-lg font-bold tabular-nums text-black">
                            {formatGbp(pkg.pricePence)}
                          </p>
                          <p className="text-xs text-neutral-500">per person</p>
                        </>
                      )}
                    </div>
                  </div>

                  <ul className="mt-3 min-h-[7.25rem] flex-1 space-y-1.5 text-sm text-black">
                    {inclusions.slice(0, 4).map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black" />
                        <span>{line}</span>
                      </li>
                    ))}
                    {inclusions.length > 4 ? (
                      <li className="text-xs text-neutral-500">
                        +{inclusions.length - 4} more inclusions
                      </li>
                    ) : null}
                  </ul>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/10 pt-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Badge variant={pkg.isActive ? 'success' : 'muted'}>
                        {pkg.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <span className="text-xs text-neutral-500">
                        {pkg._count.bookings} booking(s) · {pkg._count.enquiries} enquiry(s)
                      </span>
                    </div>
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
              )
            })}
          </div>
        )}
      </div>

      <div className={adminPanel}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-2.5">
            <h2 className="text-base font-semibold text-black">Full menu dishes</h2>
            <p className="text-sm text-neutral-500">
              Browse by category. Vegetarian and vegan dishes are labelled.
            </p>
          </div>
          <div className="space-y-1">
            <Label htmlFor="dish-search" className="text-xs text-neutral-500">
              Search in category
            </Label>
            <Input
              id="dish-search"
              value={dishSearch}
              onChange={(e) => setDishSearch(e.target.value)}
              placeholder="Dish name…"
              className="h-9 w-56 border-black/15 text-sm text-black focus-visible:ring-black/20"
            />
          </div>
        </div>

        {initialLoading ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : catalog && catalog.menuCategories.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
            <nav aria-label="Menu categories">
              <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                {catalog.menuCategories.map((cat) => {
                  const isActive = selectedCategory?.id === cat.id
                  return (
                    <li key={cat.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategorySlug(cat.slug)
                          setDishSearch('')
                        }}
                        className={cn(
                          'flex w-full min-w-[10rem] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors lg:min-w-0',
                          isActive
                            ? 'border-neutral-750 bg-neutral-750 text-white'
                            : 'border-black/10 bg-white text-black hover:bg-neutral-100'
                        )}
                      >
                        <span className="truncate">{cat.name}</span>
                        <span
                          className={cn(
                            'text-xs tabular-nums',
                            isActive ? 'text-white/80' : 'text-neutral-500'
                          )}
                        >
                          {cat.items.length}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </nav>

            {selectedCategory ? (
              <div className="min-w-0 space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-black">{selectedCategory.name}</h3>
                  {selectedCategory.description ? (
                    <p className="mt-1 text-sm text-neutral-500">{selectedCategory.description}</p>
                  ) : null}
                </div>

                {filteredItems.length === 0 ? (
                  <p className="text-sm text-neutral-500">No dishes match your filter.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {filteredItems.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-black/10 bg-white p-4 ring-1 ring-black/[0.03]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-medium text-black">{item.name}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {item.isVegan ? <Badge variant="success">Vegan</Badge> : null}
                            {item.isVegetarian && !item.isVegan ? (
                              <Badge variant="muted">Vegetarian</Badge>
                            ) : null}
                            {!item.isActive ? <Badge variant="outline">Inactive</Badge> : null}
                          </div>
                        </div>
                        {item.description ? (
                          <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-neutral-500">No menu categories found.</p>
        )}
      </div>

      <Dialog
        open={Boolean(selectedPkg)}
        onOpenChange={(open) => {
          if (!open) setSelectedPkg(null)
        }}
        className={adminDialogXl}
      >
        {selectedPkg ? (
          <>
            <div
              className={`relative shrink-0 overflow-hidden px-6 pb-5 pt-5 pr-14 text-white ${adminModalAccentClass}`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
                Food package
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight">{selectedPkg.name}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-white/25 bg-white/10 text-white">
                  {selectedPkg.code}
                </Badge>
                <Badge variant={pkgActive ? 'success' : 'muted'} className="border-white/20">
                  {pkgActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <button
                type="button"
                className="absolute right-4 top-4 cursor-pointer rounded-xl border border-white/15 bg-white/10 p-2 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                onClick={() => setSelectedPkg(null)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <DialogContent className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-neutral-100 to-neutral-50 p-6">
              <div className="space-y-5 text-sm text-black">
                <AdminDetailSection title="Website settings" icon={UtensilsCrossed}>
                  <div className="space-y-4 p-4">
                    <div className="space-y-1">
                      <Label htmlFor="cat-name" className="text-xs font-medium text-neutral-500">
                        Package name
                      </Label>
                      <Input
                        id="cat-name"
                        value={pkgName}
                        onChange={(e) => setPkgName(e.target.value)}
                        disabled={!canManage}
                        className="border-black/15 text-sm text-black focus-visible:ring-black/20"
                      />
                    </div>

                    {selectedPkg.code === 'CUSTOM' ? (
                      <p className="rounded-lg border border-black/10 bg-neutral-50/80 px-3 py-2.5 text-sm text-neutral-600">
                        Custom package has no fixed price. Enter the total on the booking form.
                      </p>
                    ) : (
                      <div className="space-y-1">
                        <Label htmlFor="cat-price" className="text-xs font-medium text-neutral-500">
                          Price per person (£)
                        </Label>
                        <Input
                          id="cat-price"
                          type="number"
                          min={0}
                          step="0.01"
                          value={pkgPricePounds}
                          onChange={(e) => setPkgPricePounds(e.target.value)}
                          disabled={!canManage}
                          className="border-black/15 text-sm text-black focus-visible:ring-black/20"
                        />
                      </div>
                    )}

                    <div className="space-y-1">
                      <Label htmlFor="cat-summary" className="text-xs font-medium text-neutral-500">
                        Short summary
                      </Label>
                      <textarea
                        id="cat-summary"
                        className="min-h-20 w-full rounded-lg border border-black/15 bg-neutral-50/50 px-3 py-2 text-sm text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
                        value={pkgSummary}
                        onChange={(e) => setPkgSummary(e.target.value)}
                        disabled={!canManage}
                        placeholder="One line shown on the card, e.g. A simple, well-balanced meal…"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={pkgActive}
                        onChange={(e) => setPkgActive(e.target.checked)}
                        disabled={!canManage}
                        className="rounded border-black/20"
                      />
                      <span>Active on website</span>
                    </label>
                  </div>
                </AdminDetailSection>

                <AdminDetailSection title="Inclusions" icon={Check}>
                  {canManage ? (
                    <>
                      <table className={`${adminDetailTable} ${adminDetailRowLast} text-sm`}>
                        <colgroup>
                          <col />
                          <col className="w-[3.5rem]" />
                        </colgroup>
                        <thead>
                          <tr>
                            <th className={adminDetailTh}>Item</th>
                            <th className={`${adminDetailTh} w-[3.5rem] px-2 text-center`} aria-hidden>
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
                              <td className="border-b border-black/10 px-3 py-2 align-middle">
                                <Input
                                  value={row.text}
                                  onChange={(e) =>
                                    setInclusionEdits((prev) =>
                                      prev.map((r) =>
                                        r.key === row.key ? { ...r, text: e.target.value } : r
                                      )
                                    )
                                  }
                                  className="h-9 w-full min-w-0 border-black/15 bg-white text-sm text-black focus-visible:ring-black/20"
                                  placeholder="e.g. Choice of 2 starters"
                                />
                              </td>
                              <td className="border-b border-black/10 px-2 py-2 text-center align-middle">
                                <div className="flex justify-center">
                                  <button
                                    type="button"
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-black"
                                    onClick={() =>
                                      setInclusionEdits((prev) =>
                                        prev.filter((r) => r.key !== row.key)
                                      )
                                    }
                                    aria-label="Remove inclusion"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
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
                              { key: newInclusionKey(), text: '' },
                            ])
                          }
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add inclusion
                        </button>
                      </div>
                    </>
                  ) : inclusionEdits.length > 0 ? (
                    <ul className="space-y-2 p-4 text-sm text-black">
                      {inclusionEdits.map((row) => (
                        <li key={row.key} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black" />
                          <span>{row.text}</span>
                        </li>
                      ))}
                    </ul>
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
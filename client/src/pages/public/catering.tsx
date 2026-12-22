import { useEffect, useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { PublicPageBanner } from '@/components/public/public-page-banner'
import { PublicCtaBand } from '@/components/public/public-cta-band'
import { SectionHeading } from '@/components/public/section-heading'
import { referenceAssets } from '@/data/reference-assets'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatGbp } from '@/lib/format'
import {
  fetchCateringPackages,
  fetchMenuCatalog,
  type CateringPackage,
  type MenuCatalog,
} from '@/lib/public-api'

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

export function CateringPage() {
  const [catering, setCatering] = useState<CateringPackage[]>([])
  const [menu, setMenu] = useState<MenuCatalog | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([fetchCateringPackages(), fetchMenuCatalog()])
      .then(([packages, catalog]) => {
        if (!active) return
        setCatering(packages)
        setMenu(catalog)
        setActiveCategory(catalog.categories[0]?.slug ?? null)
      })
      .catch(() => {
        if (active) {
          setCatering([])
          setMenu(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const selectedCategory = useMemo(() => {
    if (!menu) return null
    return menu.categories.find((cat) => cat.slug === activeCategory) ?? menu.categories[0] ?? null
  }, [menu, activeCategory])

  return (
    <>
      <PublicPageBanner
        compact
        eyebrow="Catering"
        title="Food & Menu"
        subtitle="Browse our food packages and the dishes we serve. Final choices are made together when you visit — nothing is locked in online."
        imageSrc={referenceAssets.venue.interior03}
        imageAlt="Catering at Shabnam Venue"
      />

      <section className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <SectionHeading
          title="Food packages"
          description="Prices are per person. You can swap dishes or add extras — just ask us when you come in. Extra kitchen staff is not included."
          className="mb-8"
        />

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-56 rounded-lg" />
            ))}
          </div>
        ) : catering.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {catering.map((pkg) => {
              const { summary, inclusions } = splitPackageCopy(pkg.description)
              const isCustom = pkg.code === 'CUSTOM'
              return (
                <article
                  key={pkg.id}
                  className="flex flex-col rounded-2xl border border-black/5 bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl text-navy">{pkg.name}</h3>
                    {isCustom ? (
                      <p className="text-base font-semibold text-navy">Contact for admin</p>
                    ) : (
                      <p className="text-xl font-semibold text-navy">
                        {formatGbp(pkg.pricePence)}
                        <span className="ml-1 text-sm font-normal text-muted">per person</span>
                      </p>
                    )}
                  </div>
                  {summary ? <p className="mt-2 text-sm text-muted">{summary}</p> : null}
                  {inclusions.length > 0 ? (
                    <ul className="mt-4 space-y-2 text-sm text-charcoal">
                      {inclusions.map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Food packages are being updated. Call or email us and we will talk you through the options.
          </p>
        )}
      </section>

      <section className="border-y border-border/60 bg-white py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            title="Full menu"
            description="Pick from these dishes when you plan your food package with us."
            className="mb-8"
          />

          {menu?.allergenNotice ? (
            <p className="mb-8 border-l-4 border-gold/60 bg-ivory px-4 py-3 text-sm text-charcoal">
              {menu.allergenNotice}
            </p>
          ) : null}

          {loading ? (
            <Skeleton className="h-64 w-full rounded-lg" />
          ) : menu && menu.categories.length > 0 ? (
            <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
              <nav className="lg:sticky lg:top-24 lg:self-start" aria-label="Menu categories">
                <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                  {menu.categories.map((cat) => {
                    const isActive = selectedCategory?.id === cat.id
                    return (
                      <li key={cat.id} className="shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveCategory(cat.slug)}
                          className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                            isActive
                              ? 'bg-navy text-white'
                              : 'bg-ivory text-charcoal hover:bg-navy/10'
                          }`}
                        >
                          {cat.name}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              {selectedCategory ? (
                <div>
                  <h3 className="font-display text-2xl text-navy md:text-3xl">
                    {selectedCategory.name}
                  </h3>
                  {selectedCategory.description ? (
                    <p className="mt-2 text-sm text-muted">{selectedCategory.description}</p>
                  ) : null}

                  {selectedCategory.items.length === 0 ? (
                    <p className="mt-6 text-sm text-muted">Dishes for this section will appear soon.</p>
                  ) : (
                    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                      {selectedCategory.items.map((item) => (
                        <li key={item.id} className="border-b border-border/70 pb-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-navy">{item.name}</p>
                            {item.isVegan ? <Badge variant="success">Vegan</Badge> : null}
                            {item.isVegetarian && !item.isVegan ? (
                              <Badge variant="muted">Vegetarian</Badge>
                            ) : null}
                          </div>
                          {item.description ? (
                            <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted">The menu is being updated. Please check back soon.</p>
          )}

          {menu?.menuGuideNote ? (
            <p className="mt-10 text-sm text-muted">{menu.menuGuideNote}</p>
          ) : null}
        </div>
      </section>

      <PublicCtaBand />
    </>
  )
}

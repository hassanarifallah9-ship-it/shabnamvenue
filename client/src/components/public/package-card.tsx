import { Link } from 'react-router-dom'
import { Check, Minus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { packageReferenceImage } from '@/data/reference-assets'
import { formatGbp } from '@/lib/format'
import type { VenuePackage } from '@/lib/public-api'
import { cn } from '@/lib/utils'

interface PackageCardProps {
  pkg: VenuePackage
  featured?: boolean
  /** Image tile like shabnamvenue.com home packages */
  variant?: 'default' | 'showcase'
  /** Where the “See all” pill links (home → packages list) */
  showcaseHref?: string
}

function showcaseTitle(name: string): string {
  return /package/i.test(name) ? name : `${name} Package`
}

export function PackageCard({
  pkg,
  featured,
  variant = 'default',
  showcaseHref = '/packages',
}: PackageCardProps) {
  const showFeatured = featured ?? pkg.isFeatured
  const showcase = variant === 'showcase'
  const imageSrc = pkg.imagePath ? `/${pkg.imagePath.replace(/^\//, '')}` : packageReferenceImage(pkg.code)

  if (showcase) {
    return (
      <article className="group relative aspect-[3/4] min-h-[17.5rem] w-full overflow-hidden rounded-[1.75rem] shadow-[0_8px_32px_rgba(0,0,0,0.12)] sm:min-h-[20rem] sm:rounded-[2rem] md:aspect-[4/5]">
        <img
          src={imageSrc}
          alt={`${pkg.name} at Shabnam Venue`}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/30 to-black/45" aria-hidden />
        <div className="relative flex h-full flex-col items-center justify-center px-5 pb-10 pt-8 text-center text-white sm:px-6 sm:pb-12">
          <h3 className="public-tagline-italic text-[2.35rem] leading-[1.05] drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)] sm:text-5xl md:text-[2.85rem]">
            {showcaseTitle(pkg.name)}
          </h3>
          <Link
            to={showcaseHref}
            className="mt-auto inline-flex pt-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          >
            <span className="rounded-full border border-white/90 bg-transparent px-7 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white transition-colors hover:bg-white/15 sm:px-9 sm:text-[11px]">
              See all
            </span>
          </Link>
        </div>
      </article>
    )
  }

  return (
    <Card
      className={cn(
        'flex flex-col border-border/80 transition-shadow hover:shadow-md',
        showFeatured && 'border-gold/50 ring-1 ring-gold/30'
      )}
    >
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-display text-2xl">{pkg.name}</CardTitle>
          {showFeatured ? <Badge variant="gold">Popular</Badge> : null}
        </div>
        {pkg.tagline ? <p className="text-sm text-muted">{pkg.tagline}</p> : null}
        <p className="text-2xl font-semibold text-navy">
          {formatGbp(pkg.pricePence)}
          {pkg.pricePence != null ? (
            <span className="ml-1 text-sm font-normal text-muted">from</span>
          ) : null}
        </p>
        <p className="text-xs text-muted">
          Guest capacity {pkg.capacityMin}–{pkg.capacityMax}
        </p>
      </CardHeader>
      <CardContent className="flex-1">
        {pkg.description ? (
          <p className="mb-4 text-sm leading-relaxed text-charcoal/90">{pkg.description}</p>
        ) : null}
        {pkg.inclusions.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {pkg.inclusions.map((inc) => (
              <li key={inc.id} className="flex items-start gap-2">
                {inc.isIncluded ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                ) : (
                  <Minus className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />
                )}
                <span className={inc.isIncluded ? 'text-charcoal' : 'text-muted line-through'}>
                  {inc.label}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
      <CardFooter>
        <Link to="/enquire" className="w-full">
          <Button variant="gold" className="w-full">
            Enquire about this package
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
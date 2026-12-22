import type { ReactNode } from 'react'
import { referenceAssets } from '@/data/reference-assets'
import { PublicPageBanner } from '@/components/public/public-page-banner'

interface PageHeroProps {
  title: string
  subtitle?: string
  lead?: string
  eyebrow?: string
  image?: { webp: string; jpg: string; alt: string }
  compact?: boolean
  children?: ReactNode
}

/** @deprecated Prefer PublicPageBanner — kept for page imports. */
export function PageHero({ title, subtitle, lead, eyebrow, image, compact, children }: PageHeroProps) {
  const imageSrc = image?.jpg ?? referenceAssets.venue.interior02

  return (
    <PublicPageBanner
      title={title}
      subtitle={subtitle}
      lead={lead}
      eyebrow={eyebrow}
      imageSrc={imageSrc}
      imageAlt={image?.alt ?? title}
      compact={compact}
    >
      {children}
    </PublicPageBanner>
  )
}
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PublicPageBannerProps {
  title: string
  subtitle?: string
  /** Second line under subtitle (reference about-page hero body) */
  lead?: string
  eyebrow?: string
  imageSrc?: string
  imageAlt?: string
  compact?: boolean
  tall?: boolean
  /** Reference about page — shorter hero (~30rem) with lead + tagline in a soft panel */
  aboutHero?: boolean
  /** Render italic subtitle after lead (reference about hero) */
  taglineAfterLead?: boolean
  /** Semi-transparent panel behind lead/subtitle */
  textPanel?: boolean
  /** Contact page — dark floral hero with title + lead panel (shabnamvenue.com/contact) */
  contactHero?: boolean
  /** Enquire page — “Book Now” hero (shabnamvenue.com/enquire-now) */
  bookHero?: boolean
  align?: 'center' | 'left'
  children?: ReactNode
}

export function PublicPageBanner({
  title,
  subtitle,
  lead,
  eyebrow,
  imageSrc,
  imageAlt = '',
  compact,
  tall,
  aboutHero,
  taglineAfterLead,
  textPanel,
  contactHero,
  bookHero,
  align = 'center',
  children,
}: PublicPageBannerProps) {
  const centered = align === 'center'
  const moodyHero = contactHero || bookHero

  const subtitleBlock = subtitle ? (
    <p
      className={cn(
        moodyHero
          ? 'mx-auto mt-4 max-w-3xl text-center font-sans text-sm font-light leading-relaxed text-white/95 sm:text-base md:mt-5 md:text-lg md:leading-relaxed'
          : aboutHero
            ? 'public-tagline-italic text-base leading-relaxed text-white/95 sm:text-lg md:text-xl [text-shadow:0_1px_16px_rgba(0,0,0,0.4)]'
            : 'public-tagline-italic text-lg leading-relaxed text-white/95 md:text-xl [text-shadow:0_1px_16px_rgba(0,0,0,0.4)]',
        !moodyHero && centered && 'mx-auto max-w-2xl',
        !moodyHero && (taglineAfterLead ? 'mt-5' : 'mt-4')
      )}
    >
      {subtitle}
    </p>
  ) : null

  const leadBlock = lead ? (
    <p
      className={cn(
        contactHero
          ? 'font-sans text-sm font-light leading-relaxed text-white/95 sm:text-[0.95rem] md:text-base md:leading-[1.65]'
          : aboutHero
            ? 'public-body-copy text-sm leading-[1.65] text-white/95 sm:text-base md:text-lg [text-shadow:0_1px_14px_rgba(0,0,0,0.35)]'
            : 'public-body-copy text-base leading-relaxed text-white/95 md:text-lg [text-shadow:0_1px_14px_rgba(0,0,0,0.35)]',
        centered && 'mx-auto',
        contactHero ? 'max-w-3xl' : centered && 'max-w-2xl',
        !contactHero && (taglineAfterLead ? 'mt-6' : 'mt-5')
      )}
    >
      {lead}
    </p>
  ) : null

  const copyBlock =
    lead || subtitle ? (
      <div
        className={cn(
          textPanel &&
            !contactHero &&
            (aboutHero
              ? 'mx-auto mt-5 w-full max-w-3xl rounded-lg bg-black/[0.28] px-5 py-6 backdrop-blur-[3px] sm:mt-6 sm:px-8 sm:py-7 md:mt-8'
              : 'mx-auto w-full max-w-2xl rounded-lg bg-black/[0.22] px-4 py-5 backdrop-blur-[2px] sm:px-8 sm:py-7'),
          textPanel &&
            contactHero &&
            'mx-auto mt-6 max-w-3xl rounded-2xl border border-white/10 bg-black/30 px-5 py-5 shadow-lg backdrop-blur-md sm:mt-7 sm:px-8 sm:py-6 md:mt-8',
          centered && !textPanel && 'mx-auto w-full max-w-3xl text-center',
          centered && textPanel && 'text-center'
        )}
      >
        {taglineAfterLead ? (
          <>
            {leadBlock}
            {subtitleBlock}
          </>
        ) : (
          <>
            {subtitleBlock}
            {leadBlock}
          </>
        )}
      </div>
    ) : null

  return (
    <section
      data-public-hero
      className={cn(
        'relative isolate overflow-hidden bg-charcoal text-white',
        tall && 'min-h-[min(72vh,40rem)]',
        aboutHero && !moodyHero && 'public-about-hero-section',
        moodyHero &&
          !tall &&
          'min-h-[min(58vh,28rem)] sm:min-h-[30rem] md:min-h-[32rem] lg:min-h-[34rem]'
      )}
    >
      {imageSrc ? (
        <img
          src={imageSrc}
          alt=""
          className={cn(
            'absolute inset-0 h-full w-full object-cover',
            contactHero
              ? 'object-[center_45%] sm:object-center'
              : moodyHero
                ? 'object-[center_42%]'
                : 'object-center'
          )}
          loading="eager"
          decoding="async"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-charcoal via-navy to-charcoal" />
      )}
      {/* Light tint like shabnamvenue.com — sharp photo, readable text */}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-gradient-to-b',
          contactHero
            ? 'from-black/62 via-black/38 to-black/58'
            : moodyHero
              ? 'from-black/55 via-black/42 to-black/55'
              : aboutHero
                ? 'from-black/40 via-black/22 to-black/32'
                : 'from-black/30 via-black/20 to-black/30'
        )}
        aria-hidden
      />

      <div
        className={cn(
          'relative mx-auto flex max-w-6xl flex-col px-4 sm:px-6',
          aboutHero ? 'justify-start' : 'justify-center',
          tall
            ? 'min-h-[min(72vh,40rem)] public-site-below-header pb-16 md:pb-20'
            : moodyHero
              ? 'min-h-[min(58vh,28rem)] public-site-below-header pb-12 sm:min-h-[30rem] sm:pb-14 md:min-h-[32rem] md:pb-16 lg:min-h-[34rem]'
              : aboutHero
                ? 'public-about-hero-inner'
                : compact
                ? 'public-site-below-header pb-14 md:pb-16'
                : 'public-site-below-header pb-16 md:pb-20',
          centered ? 'items-center text-center' : 'text-left'
        )}
      >
        {eyebrow ? (
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.32em] text-white/90 [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]">
            {eyebrow}
          </p>
        ) : null}
        <h1
          className={cn(
            'font-display font-medium text-white [text-shadow:0_2px_28px_rgba(0,0,0,0.45)]',
            moodyHero
              ? 'text-[2.1rem] leading-[1.12] sm:text-4xl md:text-[2.75rem] lg:text-5xl xl:text-[3.25rem]'
              : 'leading-tight',
            centered && moodyHero && 'mx-auto max-w-4xl text-balance',
            eyebrow ? 'mt-3' : null,
            aboutHero &&
              !moodyHero &&
              'max-w-4xl text-balance text-[1.85rem] leading-[1.12] sm:text-4xl md:text-[2.65rem] lg:text-[3.25rem]',
            !moodyHero &&
              !aboutHero &&
              (compact ? 'text-4xl md:text-5xl lg:text-6xl' : 'text-4xl md:text-6xl lg:text-7xl')
          )}
        >
          {title}
        </h1>
        {imageSrc && imageAlt ? <span className="sr-only">{imageAlt}</span> : null}
        {copyBlock}
        {children ? <div className={cn('mt-8', centered && 'flex justify-center')}>{children}</div> : null}
      </div>
    </section>
  )
}
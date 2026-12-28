/** Local copies of imagery from https://shabnamvenue.com/ (see public/assets/images/reference/). */
export const referenceAssets = {
  logo: '/assets/images/reference/logo.png',
  /** Transparent bg, dark script — for light footer (shabnamvenue.com) */
  logoFooter: '/assets/images/reference/logo-footer.png',
  heroSlides: [
    {
      src: '/assets/images/reference/hero-slide-01.png',
      alt: 'Your occasion, our creation — outdoor dining at Shabnam Venue',
      hasHeadlineInImage: true,
    },
    {
      src: '/assets/images/reference/hero-slide-02.png',
      alt: 'Celebrate life’s biggest moments at Shabnam Venue',
      hasHeadlineInImage: true,
    },
    {
      src: '/assets/images/reference/hero-slide-03.png',
      alt: 'Your dream wedding starts here at Shabnam Venue',
      hasHeadlineInImage: true,
    },
    {
      src: '/assets/images/reference/hero-slide-04.png',
      alt: 'Event space styling at Shabnam Venue',
      hasHeadlineInImage: true,
    },
    {
      src: '/assets/images/reference/hero-slide-05.png',
      alt: 'Reception details at Shabnam Venue',
      hasHeadlineInImage: true,
    },
  ],
  venue: {
    interior01: '/assets/images/reference/venue-interior-01.jpeg',
    interior02: '/assets/images/reference/venue-interior-02.jpeg',
    interior03: '/assets/images/reference/venue-interior-03.jpeg',
    interior04: '/assets/images/reference/venue-interior-04.jpeg',
  },
  /** https://shabnamvenue.com/events-and-venue-hire */
  venueHire: {
    hero: '/assets/images/reference/venue-hire/venue-hire-hero.jpeg',
    hosting: '/assets/images/reference/venue-hire/venue-hire-hosting.png',
  },
  /** https://shabnamvenue.com/about-event-venue */
  about: {
    heroBg: '/assets/images/reference/about-hero-bg.jpeg',
    storyBanner: '/assets/images/reference/about-story-banner.jpeg',
  },
  /** https://shabnamvenue.com/packages (2026 layout) */
  enquire: {
    hero: '/assets/images/reference/enquire-hero.jpeg',
    sideImage: '/assets/images/reference/enquire-side.jpeg',
  },
  contact: {
    /** Contact-only hero (not reused on About / Enquire / Venue heroes) */
    hero: '/assets/images/reference/contact-hero-wedding.jpeg',
    formMoss: '/assets/images/reference/contact-form-moss.jpeg',
    mapSide: '/assets/images/reference/contact-map-side.jpeg',
  },
  packages: {
    hero: '/assets/images/reference/packages-hero.jpeg',
    portraitSilver: '/assets/images/reference/packages-portrait-silver.jpeg',
    portraitGold: '/assets/images/reference/packages-portrait-gold.jpeg',
    portraitPlatinum: '/assets/images/reference/packages-portrait-platinum.jpeg',
    portraitSmallHall: '/assets/images/reference/packages-portrait-small-hall.jpeg',
    galleryWide: '/assets/images/reference/packages-gallery-wide.jpeg',
    galleryPortrait: '/assets/images/reference/packages-gallery-portrait.jpeg',
  },
} as const

export function packagePortraitImage(code: string): string {
  const key = code.toUpperCase()
  if (key.includes('SILVER')) return referenceAssets.packages.portraitSilver
  if (key.includes('PLATINUM')) return referenceAssets.packages.portraitPlatinum
  if (key.includes('SMALL') || key.includes('HALL')) return referenceAssets.packages.portraitSmallHall
  if (key.includes('GOLD')) return referenceAssets.packages.portraitGold
  return referenceAssets.packages.portraitSilver
}

/** Package card imagery aligned with live site sections. */
export function packageReferenceImage(code: string): string {
  const key = code.toUpperCase()
  if (key.includes('PLATINUM')) return referenceAssets.venue.interior01
  if (key.includes('SILVER')) return referenceAssets.venue.interior02
  if (key.includes('GOLD')) return referenceAssets.venue.interior03
  if (key.includes('SMALL') || key.includes('HALL')) return referenceAssets.venue.interior04
  return referenceAssets.venue.interior01
}
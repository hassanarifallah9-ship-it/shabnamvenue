import { PublicPageBanner } from '@/components/public/public-page-banner'
import {
  VenueBusinessSection,
  VenueCommunitySection,
  VenueHostingSection,
  VenuePrivateSection,
  VenueReserveSection,
} from '@/components/public/venue-hire-sections'
import { referenceAssets } from '@/data/reference-assets'
import { venuePageHero } from '@/data/venue-page'

export function VenuePage() {
  return (
    <div className="public-packages-page overflow-x-clip">
      <PublicPageBanner
        bookHero
        align="center"
        tall
        title={venuePageHero.title}
        subtitle={venuePageHero.subtitle}
        imageSrc={referenceAssets.venueHire.hero}
        imageAlt="Grand hall set for an event at Shabnam Venue"
      />

      <VenuePrivateSection />
      <VenueBusinessSection />
      <VenueCommunitySection />
      <VenueHostingSection />
      <VenueReserveSection />
    </div>
  )
}
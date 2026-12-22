import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PackageDetailSection } from '@/components/public/package-detail-section'
import { PackagesEnquiryBand } from '@/components/public/packages-enquiry-band'
import {
  PackagesGalleryIntro,
  PackagesTestimonialBand,
} from '@/components/public/packages-gallery-blocks'
import { PublicPageBanner } from '@/components/public/public-page-banner'
import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import { Skeleton } from '@/components/ui/skeleton'
import { packagesPageFaqs } from '@/data/packages-page'
import { referenceAssets } from '@/data/reference-assets'
import { fetchVenuePackages, type VenuePackage } from '@/lib/public-api'

export function PackagesPage() {
  const [packages, setPackages] = useState<VenuePackage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    fetchVenuePackages()
      .then((data) => {
        if (active) setPackages(data)
      })
      .catch(() => {
        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const sorted = [...packages].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div className="public-packages-page">
      <PublicPageBanner
        aboutHero
        taglineAfterLead
        title="Our Packages"
        subtitle="Tailored experiences crafted for your perfect celebration"
        imageSrc={referenceAssets.packages.hero}
        imageAlt="Long table styling at Shabnam Venue"
      />

      {loading ? (
        <section className="bg-white px-4 py-10 sm:px-6 sm:py-12">
          <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2 md:gap-10">
            <div className="order-2 space-y-4 md:order-1">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <Skeleton className="order-1 mx-auto aspect-[400/544] w-full max-w-[19rem] rounded-xl md:order-2 md:max-w-none md:rounded-[1.25rem]" />
          </div>
        </section>
      ) : error || sorted.length === 0 ? (
        <section className="bg-white px-4 py-16 text-center">
          <p className="public-body-copy text-muted">
            We could not load packages right now. Please try again later or{' '}
            <Link to="/contact" className="font-medium text-navy hover:underline">
              contact us
            </Link>
            .
          </p>
        </section>
      ) : (
        sorted.map((pkg, index) => (
          <PackageDetailSection
            key={pkg.id}
            pkg={pkg}
            imageOnRight={index % 2 === 0}
            isFirst={index === 0}
          />
        ))
      )}

      <PackagesGalleryIntro />
      <PackagesTestimonialBand />

      <section className="border-t border-black/5 bg-white px-4 py-12 sm:px-6 sm:py-16 md:py-20 lg:py-24">
        <ReferenceSectionTitle title="FAQs" />
        <dl className="mx-auto mt-8 grid max-w-5xl gap-x-8 gap-y-8 sm:mt-10 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-10 md:gap-x-16 md:gap-y-12 lg:mt-12 lg:max-w-6xl">
          {packagesPageFaqs.map((faq) => (
            <div key={faq.question}>
              <dt className="public-packages-faq-q">{faq.question}</dt>
              <dd className="public-packages-body mt-2">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <PackagesEnquiryBand />
    </div>
  )
}
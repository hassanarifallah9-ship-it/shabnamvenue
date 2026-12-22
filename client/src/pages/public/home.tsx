import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HomeHeroCarousel } from '@/components/public/home-hero-carousel'
import {
  HomeAboutSection,
  HomeCateringSection,
  HomeContactBand,
  HomeHallBand,
  HomeServicesSection,
  HomeTestimonialsSection,
} from '@/components/public/home-page-sections'
import { PackageCard } from '@/components/public/package-card'
import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import { LocalImage } from '@/components/public/local-image'
import { Skeleton } from '@/components/ui/skeleton'
import { galleryItems } from '@/data/gallery'
import { homeGallerySection, homePackagesSection } from '@/data/home-page'
import { fetchVenuePackages, type VenuePackage } from '@/lib/public-api'

export function HomePage() {
  const [packages, setPackages] = useState<VenuePackage[]>([])
  const [loadingPackages, setLoadingPackages] = useState(true)

  useEffect(() => {
    let active = true
    fetchVenuePackages()
      .then((data) => {
        if (active) setPackages(data.slice(0, 3))
      })
      .catch(() => {
        if (active) setPackages([])
      })
      .finally(() => {
        if (active) setLoadingPackages(false)
      })
    return () => {
      active = false
    }
  }, [])

  const galleryPreview = galleryItems.slice(0, homeGallerySection.previewCount)

  return (
    <div className="public-home-page overflow-x-clip">
      <HomeHeroCarousel />

      <section className="public-home-section bg-white">
        <ReferenceSectionTitle title={homePackagesSection.title} />
        <div className="mx-auto mt-8 max-w-6xl sm:mt-10 md:mt-12">
          {loadingPackages ? (
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="aspect-[3/4] rounded-[1.75rem] sm:rounded-[2rem]" />
              ))}
            </div>
          ) : packages.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} variant="showcase" showcaseHref="/packages" />
              ))}
            </div>
          ) : null}
          <div className="mt-10 text-center sm:mt-12">
            <Link
              to="/packages"
              className="inline-block rounded-full border border-charcoal bg-white px-8 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-charcoal shadow-sm transition-colors hover:bg-charcoal hover:text-white sm:px-10 sm:text-sm"
            >
              See Packages
            </Link>
          </div>
        </div>
      </section>

      <HomeHallBand />
      <HomeAboutSection />
      <HomeServicesSection />
      <HomeCateringSection />

      <section className="public-home-section">
        <ReferenceSectionTitle title={homeGallerySection.title} />
        <div className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-2 sm:mt-10 sm:gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {galleryPreview.map((item) => (
            <Link
              key={item.id}
              to="/gallery"
              className="group relative aspect-square overflow-hidden rounded-lg sm:rounded-xl"
            >
              <LocalImage
                webp={item.webp}
                jpg={item.jpg}
                alt={item.alt}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
        <div className="mt-6 text-center sm:mt-8">
          <Link to="/gallery" className="public-link-see-all text-charcoal">
            See all
          </Link>
        </div>
      </section>

      <HomeTestimonialsSection />
      <HomeContactBand />
    </div>
  )
}
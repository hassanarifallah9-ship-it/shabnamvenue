import { useState } from 'react'
import { Star } from 'lucide-react'
import { galleryItems } from '@/data/gallery'
import { ImageLightbox } from '@/components/public/image-lightbox'
import { LocalImage } from '@/components/public/local-image'
import { PublicPageBanner } from '@/components/public/public-page-banner'
import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import { referenceAssets } from '@/data/reference-assets'

const galleryHeroImage =
  galleryItems.find((item) => item.id === 'gallery-event-01')?.jpg ??
  referenceAssets.heroSlides[0]?.src ??
  referenceAssets.venue.interior01

const testimonialPickIds = ['wedding-reception-01', 'gallery-decor-01', 'gallery-stage-01']

export function GalleryPage() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const openLightbox = (itemId: string) => {
    const index = galleryItems.findIndex((g) => g.id === itemId)
    if (index >= 0) setLightboxIndex(index)
  }

  return (
    <>
      <PublicPageBanner
        tall
        title="Gallery Moments"
        subtitle="Step inside our event space through these carefully curated images that capture its charm and spirit."
        imageSrc={galleryHeroImage}
        imageAlt="Celebrations and décor at Shabnam Venue"
      />

      <section className="bg-white px-4 py-12 md:py-16">
        <p className="text-center text-sm text-muted md:text-base">
          Snapshots capturing the charm and vibe of our venue.
        </p>
        <ReferenceSectionTitle title="Gallery Moments" className="mt-6" />
        <GalleryGrid onOpen={setLightboxIndex} />
      </section>

      <section className="border-t border-black/5 bg-[#f3f3f3] px-4 py-14 md:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-2">
          <div className="grid grid-cols-2 gap-3">
            {testimonialPickIds.map((id) => {
              const item = galleryItems.find((g) => g.id === id)
              if (!item) return null
              return (
                <button
                  key={item.id}
                  type="button"
                  className="group relative aspect-square overflow-hidden rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  onClick={() => openLightbox(item.id)}
                >
                  <LocalImage
                    webp={item.webp}
                    jpg={item.jpg}
                    alt={item.alt}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              )
            })}
          </div>
          <blockquote className="text-center md:text-left">
            <h3 className="public-section-title-sm text-charcoal md:text-4xl">Gallery Moments</h3>
            <p className="mt-4 text-base leading-relaxed text-muted">
              The gallery&apos;s vibe captured our event perfectly—every photo tells a story.
            </p>
            <footer className="mt-6">
              <div className="flex justify-center gap-0.5 text-gold md:justify-start" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <cite className="mt-2 block text-sm font-semibold not-italic text-charcoal">J &amp; M</cite>
            </footer>
          </blockquote>
        </div>
      </section>

      {lightboxIndex != null ? (
        <ImageLightbox
          items={galleryItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      ) : null}
    </>
  )
}

function GalleryGrid({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2 md:gap-6">
      {galleryItems.map((item, index) => (
        <button
          key={item.id}
          type="button"
          className="group relative aspect-square overflow-hidden rounded-[2rem] bg-[#eee] text-left shadow-sm ring-1 ring-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          onClick={() => onOpen(index)}
        >
          <LocalImage
            webp={item.webp}
            jpg={item.jpg}
            alt={item.alt}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>
      ))}
    </div>
  )
}
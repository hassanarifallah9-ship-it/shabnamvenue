import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LocalImage } from '@/components/public/local-image'
import { galleryItems } from '@/data/gallery'
import { referenceAssets } from '@/data/reference-assets'

const bentoIds = ['wedding-table-01', 'wedding-decor-01', 'celebration-01'] as const

function galleryById(id: string) {
  return galleryItems.find((g) => g.id === id)
}

const galleryTileClass =
  'block overflow-hidden rounded-xl shadow-sm sm:rounded-[1.25rem]'

export function PackagesGalleryIntro() {
  const [top, bottom, tall] = bentoIds.map((id) => galleryById(id))

  return (
    <section className="border-t border-black/5 bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl items-start gap-8 sm:gap-10 md:grid-cols-[minmax(0,34%)_minmax(0,1fr)] md:items-center md:gap-8 lg:grid-cols-[minmax(0,32%)_minmax(0,68%)] lg:gap-10 xl:gap-12">
        <div className="min-w-0 md:max-w-sm lg:max-w-xs lg:pl-4 xl:pl-8">
          <h2 className="public-package-detail-title text-charcoal">Gallery</h2>
          <p className="public-packages-body mt-4 max-w-sm sm:mt-5">
            Moments captured from unforgettable celebrations at Shabnam Venue.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[28rem]:grid-cols-2 min-[28rem]:grid-rows-2 min-[28rem]:gap-3.5 sm:gap-4 lg:gap-5">
          {top ? (
            <Link
              to="/gallery"
              className={cn(
                galleryTileClass,
                'min-[28rem]:col-start-1 min-[28rem]:row-start-1'
              )}
            >
              <LocalImage
                webp={top.webp}
                jpg={top.jpg}
                alt={top.alt}
                className="aspect-[3/2] w-full min-[28rem]:aspect-[3/2]"
                imgClassName="aspect-[3/2] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
            </Link>
          ) : null}
          {bottom ? (
            <Link
              to="/gallery"
              className={cn(
                galleryTileClass,
                'min-[28rem]:col-start-1 min-[28rem]:row-start-2'
              )}
            >
              <LocalImage
                webp={bottom.webp}
                jpg={bottom.jpg}
                alt={bottom.alt}
                className="aspect-[3/2] w-full"
                imgClassName="aspect-[3/2] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
            </Link>
          ) : null}
          {tall ? (
            <Link
              to="/gallery"
              className={cn(
                galleryTileClass,
                'min-[28rem]:col-start-2 min-[28rem]:row-span-2 min-[28rem]:row-start-1'
              )}
            >
              <LocalImage
                webp={tall.webp}
                jpg={tall.jpg}
                alt={tall.alt}
                className="aspect-[4/5] w-full min-[28rem]:h-full min-[28rem]:min-h-[12rem] min-[28rem]:aspect-auto lg:min-h-[24rem] xl:min-h-[28rem]"
                imgClassName="h-full min-h-[inherit] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export function PackagesTestimonialBand() {
  return (
    <section className="border-t border-black/5 bg-white">
      <div className="grid lg:grid-cols-2">
        <img
          src={referenceAssets.packages.galleryWide}
          alt="Reception table at Shabnam Venue"
          className="h-52 w-full object-cover sm:h-60 md:h-72 lg:h-full lg:min-h-[20rem] xl:min-h-[22rem]"
          loading="lazy"
        />
        <div className="flex min-h-[14rem] flex-col items-center justify-center bg-[#1a6ae0] px-5 py-10 text-center text-white sm:min-h-[16rem] sm:px-8 sm:py-12 md:px-10 lg:min-h-[20rem] lg:px-12 xl:min-h-[22rem]">
          <div className="flex gap-1" aria-hidden>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current text-white sm:h-4 sm:w-4" />
            ))}
          </div>
          <p className="mt-5 max-w-md text-sm font-light leading-relaxed sm:mt-6 sm:text-base md:text-lg">
            Our wedding felt like a royal celebration—every detail was flawless and unforgettable.
          </p>
          <img
            src={referenceAssets.packages.galleryPortrait}
            alt=""
            className="mt-6 h-11 w-11 rounded-full object-cover ring-2 ring-white/40 sm:mt-8 sm:h-12 sm:w-12"
            loading="lazy"
          />
          <p className="mt-2 text-sm font-semibold tracking-wide sm:mt-3">Emma &amp; Liam</p>
        </div>
      </div>
    </section>
  )
}
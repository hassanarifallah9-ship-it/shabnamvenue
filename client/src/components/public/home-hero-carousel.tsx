import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { referenceAssets } from '@/data/reference-assets'
import { cn } from '@/lib/utils'

const INTERVAL_MS = 6500

export function HomeHeroCarousel() {
  const slides = referenceAssets.heroSlides
  const [index, setIndex] = useState(0)

  const go = useCallback(
    (dir: -1 | 1) => {
      setIndex((i) => (i + dir + slides.length) % slides.length)
    },
    [slides.length]
  )

  useEffect(() => {
    const timer = window.setInterval(() => go(1), INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [go])

  return (
    <section
      data-public-hero
      className="relative isolate min-h-[min(88svh,52rem)] w-full overflow-hidden bg-[#1a1a1a] text-white pt-[var(--public-header-h)] sm:min-h-[min(100svh,52rem)]"
    >
      {slides.map((slide, i) => (
        <div
          key={slide.src}
          className={cn(
            'absolute inset-0 z-0 transition-opacity duration-1000 ease-out',
            i === index ? 'opacity-100' : 'opacity-0'
          )}
          aria-hidden={i !== index}
        >
          <img
            src={slide.src}
            alt={i === index ? slide.alt : ''}
            className="h-full w-full object-cover object-center"
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </div>
      ))}
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/15 from-0% via-transparent via-35% to-black/15 to-100%"
        aria-hidden
      />

      <HeroCopy slide={slides[index]} />

      <button
        type="button"
        onClick={() => go(-1)}
        className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/25 text-white transition hover:bg-black/40 sm:left-6"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-black/25 text-white transition hover:bg-black/40 sm:right-6"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            className={cn(
              'h-2 w-2 rounded-full transition-all',
              i === index ? 'w-6 bg-white' : 'bg-white/45 hover:bg-white/70'
            )}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
          />
        ))}
      </div>
    </section>
  )
}

type HeroSlide = (typeof referenceAssets.heroSlides)[number]

/** Reference hero PNGs already include headline + subcopy — extra HTML text caused overlap. */
function HeroCopy({ slide }: { slide: HeroSlide }) {
  if (slide.hasHeadlineInImage) {
    return (
      <h1 className="sr-only">{slide.alt}</h1>
    )
  }

  return (
    <div className="relative z-10 flex min-h-[calc(100svh-var(--public-header-h))] max-h-[48rem] flex-col items-center justify-center px-4 pb-20 pt-6 text-center md:px-8">
      <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-white/90 sm:text-xs">
        Welcome to Shabnam Venue
      </p>
      <h1 className="public-tagline-italic mt-4 max-w-4xl text-5xl leading-none text-white sm:text-6xl md:text-7xl lg:text-8xl">
        Your Occasion
        <br />
        Our Creation
      </h1>
      <p className="mt-6 max-w-xl text-[11px] font-medium uppercase leading-relaxed tracking-[0.22em] text-white/85 sm:text-xs">
        From weddings to corporate events, our stunning venue provides the perfect setting for
        unforgettable moments
      </p>
    </div>
  )
}
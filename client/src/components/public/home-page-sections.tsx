import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { LocalImage } from '@/components/public/local-image'
import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import { Button } from '@/components/ui/button'
import {
  homeAbout,
  homeCateringBand,
  homeContactBand,
  homeHallBand,
  homeServices,
  homeServicesSection,
  homeTestimonials,
} from '@/data/home-page'
import { enquireCta, siteContact } from '@/data/site'
import { cn } from '@/lib/utils'

export function HomeHallBand() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0b1118] px-4 py-14 text-white sm:px-6 sm:py-16 md:py-20">
      <img
        src={homeAbout.image}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        loading="lazy"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-[#0b1118]/75" aria-hidden />
      <div className="relative mx-auto max-w-3xl text-center">
        <h2 className="public-tagline-italic text-3xl sm:text-4xl md:text-[2.75rem]">
          {homeHallBand.title}
        </h2>
        <p className="public-packages-body mx-auto mt-4 max-w-2xl text-white/82 sm:mt-5">
          {homeHallBand.lead}
        </p>
        <div className="mx-auto mt-8 grid max-w-2xl gap-4 text-left sm:mt-10 sm:grid-cols-2 sm:gap-5">
          {homeHallBand.halls.map((hall) => (
            <div key={hall.title} className="rounded-xl border border-white/15 bg-white/5 p-4 sm:p-5">
              <h3 className="font-display text-lg text-white">{hall.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">{hall.description}</p>
            </div>
          ))}
        </div>
        <Link
          to="/venue"
          className="mt-8 inline-flex rounded-lg bg-[#25D366] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#20bd5a] sm:mt-10"
        >
          View More
        </Link>
      </div>
    </section>
  )
}

export function HomeAboutSection() {
  return (
    <section className="public-home-section bg-white">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="order-2 min-w-0 lg:order-1">
          <ReferenceSectionTitle title={homeAbout.title} align="left" />
          {homeAbout.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="public-body-copy mt-4 text-charcoal/90 first:mt-5 sm:mt-5">
              {paragraph}
            </p>
          ))}
          <Link to={homeAbout.ctaHref} className="mt-8 inline-block">
            <Button
              variant="gold"
              size="lg"
              className="w-full rounded-full px-8 font-sans text-sm font-semibold tracking-wide sm:w-auto"
            >
              {homeAbout.ctaLabel}
            </Button>
          </Link>
        </div>
        <div className="order-1 min-w-0 lg:order-2">
          <img
            src={homeAbout.image}
            alt="Floral arch styling at Shabnam Venue"
            className="aspect-[4/5] w-full max-h-[32rem] rounded-2xl object-cover shadow-lg lg:max-h-[36rem]"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  )
}

export function HomeServicesSection() {
  return (
    <section className="relative isolate overflow-hidden">
      <img
        src={homeServicesSection.backgroundImage}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.14]"
        loading="lazy"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-white/92" aria-hidden />
      <div className="public-home-section relative">
        <ReferenceSectionTitle title={homeServicesSection.title} />
        <p className="public-section-lead mt-0 max-w-2xl">{homeServicesSection.lead}</p>
        <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {homeServices.map((item) => (
            <article
              key={item.title}
              className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)]"
            >
              <img
                src={item.image}
                alt=""
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <div className="px-4 py-5 text-center sm:px-5 sm:py-6">
                <h3 className="public-tagline-italic text-xl text-charcoal sm:text-2xl">{item.title}</h3>
                <p className="public-body-copy mt-2 text-sm text-charcoal/85">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function HomeCateringSection() {
  return (
    <section className="relative overflow-hidden bg-[#0c1322] text-white">
      <img
        src={homeCateringBand.image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-30"
        loading="lazy"
        aria-hidden
      />
      <div className="absolute inset-0 bg-[#0c1322]/88" aria-hidden />
      <div className="public-home-section relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="text-center lg:text-left">
          <ReferenceSectionTitle title={homeCateringBand.title} inverted align="left" />
          <p className="public-body-copy mt-5 text-white/85 sm:mt-6">{homeCateringBand.body}</p>
          <Link to={homeCateringBand.ctaHref} className="mt-8 inline-block">
            <Button
              variant="gold"
              size="lg"
              className="w-full rounded-full px-8 font-sans text-sm font-semibold tracking-wide sm:w-auto"
            >
              {homeCateringBand.ctaLabel}
            </Button>
          </Link>
        </div>
        <img
          src={homeCateringBand.image}
          alt="Reception styling at Shabnam Venue"
          className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xl ring-1 ring-white/10"
          loading="lazy"
        />
      </div>
    </section>
  )
}

export function HomeTestimonialsSection() {
  return (
    <section className={cn('public-home-section', 'bg-white')}>
      <ReferenceSectionTitle title="What Our Guests Say" />
      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {homeTestimonials.map((t) => (
          <blockquote
            key={t.name}
            className="flex flex-col rounded-2xl border border-black/5 bg-[#fafafa] p-5 sm:p-6"
          >
            <div className="flex gap-0.5 text-gold" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="public-body-copy mt-4 flex-1 text-sm text-charcoal">&ldquo;{t.quote}&rdquo;</p>
            <footer className="mt-4 text-sm font-medium text-muted">— {t.name}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  )
}

export function HomeContactBand() {
  return (
    <section className="bg-[#0c1322] px-4 py-14 text-white sm:px-6 sm:py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="public-tagline-italic text-center text-3xl sm:text-4xl md:text-[2.5rem]">
          {homeContactBand.title}
        </h2>
        <div className="mt-10 grid gap-8 sm:mt-12 md:grid-cols-3 md:gap-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Enquiry hours</p>
            <p className="public-packages-body mt-2 text-white/90">{siteContact.enquiryHours.weekdays}</p>
            <p className="public-packages-body text-white/90">{siteContact.enquiryHours.weekends}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Address</p>
            <p className="public-packages-body mt-2 text-white/90">{siteContact.address.full}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Contact</p>
            <a href={siteContact.phoneHref} className="public-packages-body mt-2 block text-white/90 hover:text-white">
              {siteContact.phone}
            </a>
            <a href={siteContact.emailHref} className="public-packages-body block text-white/90 hover:text-white">
              {siteContact.email}
            </a>
          </div>
        </div>
        <div className="mt-10 text-center sm:mt-12">
          <Link
            to={enquireCta.href}
            className="inline-flex min-w-[12rem] items-center justify-center rounded-lg bg-[#25D366] px-10 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#20bd5a]"
          >
            {enquireCta.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
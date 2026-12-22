import { Link } from 'react-router-dom'
import {
  venueBusinessEvents,
  venueCommunityEvents,
  venueHostingBand,
  venuePrivateCelebrations,
  venueReserveBand,
  type VenueBusinessCardItem,
  type VenueHireCardItem,
} from '@/data/venue-page'
import { siteContact } from '@/data/site'
import { cn } from '@/lib/utils'

function VenuePrivateCelebrationCard({ card }: { card: VenueHireCardItem }) {
  return (
    <article className="venue-private-card flex h-full flex-col bg-[#0b1221] text-left text-white">
      <img
        src={card.image}
        alt=""
        className="aspect-[4/3] w-full object-cover"
        loading="lazy"
        decoding="async"
      />
      <div className="flex flex-1 flex-col px-5 py-6 sm:px-6 sm:py-7">
        <h3 className="public-tagline-italic text-[1.65rem] leading-[1.12] text-white sm:text-[1.85rem] md:text-[2rem]">
          {card.title}
        </h3>
        <p className="mt-3 flex-1 font-sans text-sm leading-relaxed text-white/68 sm:text-[0.9375rem]">
          {card.description}
        </p>
        {card.viewMore ? (
          <Link
            to="/enquire"
            className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-b from-[#34b355] to-[#5fd46f] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-[filter] hover:brightness-105 sm:mt-6"
          >
            View More
          </Link>
        ) : null}
      </div>
    </article>
  )
}

export function VenuePrivateSection() {
  return (
    <section className="venue-private-section bg-white px-4 py-12 sm:px-6 sm:py-14 md:py-16 lg:py-[4.5rem]">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.75rem]">
          {venuePrivateCelebrations.title}
        </h2>
        <p className="public-packages-body mx-auto mt-4 max-w-3xl text-charcoal/85 sm:mt-5">
          {venuePrivateCelebrations.intro}
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {venuePrivateCelebrations.cards.map((card) => (
          <VenuePrivateCelebrationCard key={card.title} card={card} />
        ))}
      </div>
    </section>
  )
}

function VenueBusinessMasonryCard({ card }: { card: VenueBusinessCardItem }) {
  const tall = card.size !== 'medium'

  return (
    <article className="venue-business-card mb-5 break-inside-avoid sm:mb-6">
      <div
        className={cn(
          'overflow-hidden rounded-2xl border border-[#c8a96b]/75 bg-[#141c28] p-3 shadow-sm sm:rounded-[1.15rem] sm:p-3.5',
          tall && 'venue-business-card--tall'
        )}
      >
        <img
          src={card.image}
          alt=""
          className={cn(
            'w-full rounded-xl object-cover',
            tall ? 'aspect-[4/3.2] sm:aspect-[4/3.35]' : 'aspect-[4/3]'
          )}
          loading="lazy"
          decoding="async"
        />
        <div className="px-1.5 pb-2 pt-4 sm:px-2 sm:pt-5">
          <h3 className="public-tagline-italic text-[1.65rem] leading-[1.15] text-[#d4bc8a] sm:text-[1.85rem] md:text-[2rem]">
            {card.title}
          </h3>
          <p
            className={cn(
              'mt-3 font-sans text-sm leading-relaxed text-white/72',
              tall ? 'min-h-[4.5rem] sm:min-h-[5rem]' : 'min-h-[3.25rem]'
            )}
          >
            {card.description}
          </p>
        </div>
      </div>
    </article>
  )
}

export function VenueBusinessSection() {
  return (
    <section className="venue-business-section bg-[#0b1118] px-4 py-12 text-white sm:px-6 sm:py-14 md:py-16 lg:py-[4.5rem]">
      <div className="mx-auto max-w-6xl text-center">
        <p className="public-tagline-italic text-sm tracking-wide text-[#c8a96b] sm:text-base">
          — {venueBusinessEvents.eyebrow} —
        </p>
        <h2 className="public-tagline-italic mt-3 text-3xl text-white sm:mt-4 sm:text-4xl md:text-[2.75rem] lg:text-5xl">
          {venueBusinessEvents.title}
        </h2>
        <p className="public-packages-body mx-auto mt-4 max-w-3xl text-white/78 sm:mt-5">
          {venueBusinessEvents.intro}
        </p>
      </div>

      <div className="venue-business-masonry mx-auto mt-10 max-w-6xl sm:mt-12 md:mt-14">
        {venueBusinessEvents.cards.map((card) => (
          <VenueBusinessMasonryCard key={card.title} card={card} />
        ))}
      </div>

      <p className="public-packages-body mx-auto mt-10 max-w-2xl text-center text-white/78 sm:mt-12 md:mt-14">
        {venueBusinessEvents.footer}
      </p>
      <div className="mt-8 text-center sm:mt-10">
        <Link
          to="/enquire"
          className="inline-flex min-w-[10rem] items-center justify-center rounded-lg bg-white px-8 py-3 text-sm font-semibold text-[#0b1118] shadow-sm transition-colors hover:bg-white/92"
        >
          Enquire Now
        </Link>
      </div>
    </section>
  )
}

type CommunityImageShape = 'landscape' | 'portrait' | 'wide'

function VenueCommunityCard({
  card,
  shape,
}: {
  card: VenueHireCardItem
  shape: CommunityImageShape
}) {
  return (
    <article className="venue-community-card flex h-full flex-col rounded-2xl border border-[#c4a962]/70 bg-white p-4 shadow-sm sm:rounded-[1.15rem] sm:p-5">
      <img
        src={card.image}
        alt=""
        className={cn(
          'w-full rounded-xl object-cover',
          shape === 'portrait' && 'aspect-[3/4]',
          shape === 'landscape' && 'aspect-[16/10]',
          shape === 'wide' && 'aspect-[2/1] sm:aspect-[2.05/1]'
        )}
        loading="lazy"
        decoding="async"
      />
      <div className="mt-4 flex flex-1 flex-col text-left sm:mt-5">
        <h3 className="public-tagline-italic text-[1.55rem] leading-[1.2] text-charcoal sm:text-[1.7rem] md:text-[1.85rem]">
          {card.title}
        </h3>
        <p className="public-packages-body mt-2.5 text-sm leading-relaxed text-charcoal/85 sm:mt-3">
          {card.description}
        </p>
      </div>
    </article>
  )
}

const communityPrimaryShapes: CommunityImageShape[] = [
  'landscape',
  'landscape',
  'landscape',
  'landscape',
  'portrait',
  'portrait',
  'portrait',
  'portrait',
]

export function VenueCommunitySection() {
  const primary = venueCommunityEvents.cards.slice(0, 8)
  const wide = venueCommunityEvents.cards.slice(8)

  return (
    <section className="venue-community-section bg-[#ededed] px-4 py-12 sm:px-6 sm:py-14 md:py-16 lg:py-[4.5rem]">
      <div className="mx-auto max-w-6xl text-center">
        <p className="public-tagline-italic text-sm tracking-wide text-[#9a8350] sm:text-base">
          — {venueCommunityEvents.eyebrow} —
        </p>
        <h2 className="public-tagline-italic mt-3 text-3xl text-charcoal sm:mt-4 sm:text-4xl md:text-[2.75rem]">
          {venueCommunityEvents.title}
        </h2>
        <p className="public-packages-body mx-auto mt-4 max-w-3xl text-charcoal/85 sm:mt-5">
          {venueCommunityEvents.intro}
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {primary.map((card, index) => (
          <VenueCommunityCard
            key={card.title}
            card={card}
            shape={communityPrimaryShapes[index] ?? 'landscape'}
          />
        ))}
      </div>

      <div className="mx-auto mt-5 grid max-w-6xl grid-cols-1 gap-5 sm:mt-6 md:grid-cols-2 md:gap-6">
        {wide.map((card) => (
          <VenueCommunityCard key={card.title} card={card} shape="wide" />
        ))}
      </div>
    </section>
  )
}

export function VenueHostingSection() {
  return (
    <section className="border-t border-black/5 bg-[#ededed] px-4 py-12 sm:px-6 sm:py-14 md:py-16">
      <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2 md:gap-12 lg:gap-16">
        <div className="order-2 min-w-0 md:order-1">
          <img
            src={venueHostingBand.image}
            alt="Styled dining at Shabnam Venue"
            className="aspect-[4/5] w-full rounded-xl object-cover shadow-sm sm:rounded-2xl md:aspect-[768/900] md:max-h-[36rem]"
            loading="lazy"
          />
        </div>
        <div className="order-1 min-w-0 md:order-2">
          <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.35rem]">
            {venueHostingBand.title}
          </h2>
          {venueHostingBand.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="public-packages-body mt-4 first:mt-5">
              {paragraph}
            </p>
          ))}
          <Link
            to="/enquire"
            className="mt-8 inline-flex rounded-md bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#20bd5a]"
          >
            Enquire Now
          </Link>
        </div>
      </div>
    </section>
  )
}

export function VenueReserveSection() {
  return (
    <section className="bg-[#0c1322] px-4 py-12 text-white sm:px-6 sm:py-14 md:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="public-tagline-italic text-3xl sm:text-4xl md:text-[2.35rem]">
          {venueReserveBand.title}
        </h2>
        <p className="public-packages-body mt-4 text-white/85 sm:mt-5">{venueReserveBand.body}</p>
        <div className="mt-6 space-y-1 text-sm sm:text-base">
          <a href={siteContact.emailHref} className="block text-white/90 hover:text-white">
            {venueReserveBand.emails[0]}
          </a>
          <a href={siteContact.businessEmailHref} className="block text-white/90 hover:text-white">
            {venueReserveBand.emails[1]}
          </a>
        </div>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Link
            to="/enquire"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#25D366] px-8 text-sm font-semibold text-white hover:bg-[#20bd5a]"
          >
            Enquire Now
          </Link>
          <a
            href={siteContact.phoneHref}
            className="inline-flex h-11 items-center justify-center rounded-full border border-white/40 px-8 text-sm font-semibold text-white hover:bg-white/10"
          >
            Call {siteContact.phone}
          </a>
        </div>
      </div>
    </section>
  )
}
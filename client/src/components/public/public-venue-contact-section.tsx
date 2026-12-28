import type { ReactNode } from 'react'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { referenceAssets } from '@/data/reference-assets'
import { siteContact } from '@/data/site'

function ContactCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof MapPin
  title: string
  children: ReactNode
}) {
  return (
    <div className="flex gap-3 rounded-2xl border border-black/[0.08] bg-white/80 p-4 sm:gap-4 sm:p-5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-charcoal">
        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">{title}</h3>
        <div className="public-packages-body mt-1.5 text-charcoal/90 [&_a]:text-charcoal [&_a]:underline-offset-2 hover:[&_a]:text-navy hover:[&_a]:underline">
          {children}
        </div>
      </div>
    </div>
  )
}

export function PublicVenueContactSection({
  title,
  body,
  mapQuery,
}: {
  title: string
  body: string
  mapQuery: string
}) {
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`

  return (
    <>
      <section className="border-t border-black/[0.06] bg-[#ededed] px-4 py-10 sm:px-6 sm:py-12 md:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="text-center md:text-left">
            <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.15rem]">
              {title}
            </h2>
            <p className="public-packages-body mx-auto mt-3 max-w-xl md:mx-0">{body}</p>
          </div>

          <p className="public-tagline-italic mx-auto mt-8 max-w-md text-center text-xl text-charcoal/90 md:mx-0 md:text-left sm:text-2xl">
            Your occasion, our creation
          </p>

          <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            <ContactCard icon={MapPin} title="Address">
              <p className="whitespace-pre-line">{siteContact.address.full}</p>
            </ContactCard>
            <ContactCard icon={Phone} title="Phone">
              <a href={siteContact.phoneHref}>{siteContact.phone}</a>
            </ContactCard>
            <ContactCard icon={Mail} title="Email">
              <a href={siteContact.emailHref}>{siteContact.email}</a>
            </ContactCard>
            <ContactCard icon={Clock} title="Enquiry hours">
              <p>
                Mon–Fri: 11am – 6pm
                <br />
                Sat–Sun: 1pm – 8pm
              </p>
            </ContactCard>
            <ContactCard icon={Clock} title="Venue hire">
              <p>Events by arrangement — ask us about your preferred date.</p>
            </ContactCard>
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-black/[0.08] bg-white/80 p-4 sm:p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">Quick chat</p>
                <p className="public-packages-body mt-1.5 text-charcoal/90">
                  Prefer WhatsApp? Message us for a fast reply.
                </p>
              </div>
              <a
                href={siteContact.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-semibold text-white transition-colors hover:bg-[#20bd5a] sm:w-auto sm:self-start sm:px-6"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                WhatsApp Now
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#ededed] px-4 pb-10 sm:px-6 sm:pb-12 md:pb-14">
        <div className="mx-auto grid max-w-6xl gap-4 sm:gap-5 md:grid-cols-2 md:gap-6">
          <img
            src={referenceAssets.contact.mapSide}
            alt="Outdoor space at Shabnam Venue"
            className="aspect-[16/11] w-full rounded-xl object-cover shadow-sm sm:rounded-2xl md:aspect-[1440/913] md:min-h-[14rem]"
            loading="lazy"
          />
          <div className="overflow-hidden rounded-xl shadow-sm sm:rounded-2xl">
            <iframe
              title="Shabnam Venue on Google Maps"
              src={mapSrc}
              className="aspect-[16/11] min-h-[14rem] w-full border-0 md:aspect-auto md:h-full md:min-h-[14rem]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  )
}
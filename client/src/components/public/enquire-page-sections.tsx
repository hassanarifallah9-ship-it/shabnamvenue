import { Link } from 'react-router-dom'
import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import {
  enquireCtaBand,
  enquireFaqs,
  enquireMapQuery,
  enquireVenueGrid,
  enquireVenueIntro,
} from '@/data/enquire-page'
import { siteContact } from '@/data/site'

const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(enquireMapQuery)}&output=embed`

export function EnquireVenueSection() {
  return (
    <section className="border-t border-black/5 bg-[#ededed] px-4 py-12 sm:px-6 sm:py-14 md:py-16">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.35rem]">
          {enquireVenueIntro.title}
        </h2>
        <p className="public-packages-body mx-auto mt-4 max-w-xl">{enquireVenueIntro.body}</p>

        <div className="mt-10 grid gap-8 text-left sm:grid-cols-2 md:grid-cols-3 lg:gap-8">
          {enquireVenueGrid.map((cell) => (
            <div key={cell.label} className="min-w-0">
              <h3 className="text-sm font-semibold text-charcoal">{cell.label}</h3>
              {'whatsapp' in cell && cell.whatsapp ? (
                <a
                  href={siteContact.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#20bd5a]"
                >
                  WhatsApp Now
                </a>
              ) : 'href' in cell && cell.href ? (
                <a
                  href={cell.href}
                  className="public-packages-body mt-2 block whitespace-pre-line text-charcoal/85 hover:text-navy"
                >
                  {'value' in cell ? cell.value : ''}
                </a>
              ) : (
                <p className="public-packages-body mt-2 whitespace-pre-line text-charcoal/85">
                  {'value' in cell ? cell.value : ''}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 overflow-hidden rounded-xl sm:mt-10 sm:rounded-2xl">
          <iframe
            title="Shabnam Venue on Google Maps"
            src={mapSrc}
            className="aspect-[16/7] min-h-[14rem] w-full border-0 sm:min-h-[16rem] md:min-h-[18rem]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  )
}

export function EnquireCtaBand() {
  return (
    <section className="bg-[#0c1322] px-4 py-12 text-white sm:px-6 sm:py-14 md:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <ReferenceSectionTitle title={enquireCtaBand.title} inverted className="font-display" />
        <p className="public-packages-body mt-4 text-white/85 sm:mt-5">{enquireCtaBand.subtitle}</p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Link
            to="/contact"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#176be0] px-8 text-sm font-semibold text-white hover:bg-[#155bc4]"
          >
            Contact Us
          </Link>
          <a
            href={siteContact.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#25D366] px-8 text-sm font-semibold text-white hover:bg-[#20bd5a]"
          >
            WhatsApp Now
          </a>
        </div>
      </div>
    </section>
  )
}

export function EnquireFaqSection() {
  return (
    <section className="border-t border-black/5 bg-white px-4 py-12 sm:px-6 sm:py-14 md:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
        <ReferenceSectionTitle title="FAQs" align="left" className="lg:pt-2" />
        <dl className="space-y-8 sm:space-y-10">
          {enquireFaqs.map((faq) => (
            <div key={faq.question}>
              <dt className="public-packages-faq-q">{faq.question}</dt>
              <dd className="public-packages-body mt-2">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
import { Link } from 'react-router-dom'
import { PageHero } from '@/components/public/page-hero'
import { alcoholNotice, siteContact } from '@/data/site'

export function TermsPage() {
  return (
    <>
      <PageHero compact title="Terms & Conditions" subtitle="Business rules for enquiries and events at Shabnam Venue." />

      <article className="mx-auto max-w-3xl px-4 py-14 md:py-16">
        <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:p-10">
        <section className="space-y-4 text-sm leading-relaxed text-charcoal">
          <h2 className="font-display text-xl text-navy">Enquiries & bookings</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted">
            <li>Submitting an online enquiry does not confirm a booking or hold a date.</li>
            <li>Bookings are confirmed only after deposit verification and written agreement by Shabnam Venue.</li>
            <li>Quotations are provided offline following review of your requirements and availability.</li>
            <li>Payments are handled offline (for example BACS, cash or card at the venue) — there is no online checkout.</li>
          </ul>

          <h2 className="font-display pt-4 text-xl text-navy">Alcohol policy</h2>
          <p className="rounded-md border border-gold/40 bg-gold/10 px-4 py-3 text-charcoal">{alcoholNotice}</p>

          <h2 className="font-display pt-4 text-xl text-navy">Venue use</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted">
            <li>Guest numbers should align with the selected package capacity; our team may advise alternatives if numbers exceed limits.</li>
            <li>Event times, access and set-down arrangements are agreed at booking stage.</li>
            <li>Clients are responsible for the conduct of their guests and suppliers while on site.</li>
          </ul>

          <h2 className="font-display pt-4 text-xl text-navy">Cancellations & changes</h2>
          <p className="rounded-md border border-border bg-white px-4 py-3 text-muted">
            <strong className="text-charcoal">Pending owner approval:</strong> Full cancellation, postponement and refund terms
            will be set out in the signed booking agreement. This section will be updated once final legal wording is
            approved.
          </p>

          <h2 className="font-display pt-4 text-xl text-navy">Liability</h2>
          <p className="rounded-md border border-border bg-white px-4 py-3 text-muted">
            <strong className="text-charcoal">Pending owner approval:</strong> Detailed limitation of liability and
            insurance requirements will appear here following legal review.
          </p>

          <h2 className="font-display pt-4 text-xl text-navy">Contact</h2>
          <p className="text-muted">
            Questions about these terms? Email{' '}
            <a href={siteContact.emailHref} className="text-navy hover:text-gold">
              {siteContact.email}
            </a>{' '}
            or see our{' '}
            <Link to="/privacy" className="text-navy hover:text-gold">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
        </div>
      </article>
    </>
  )
}
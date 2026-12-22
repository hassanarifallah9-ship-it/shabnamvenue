import { Link } from 'react-router-dom'
import { PageHero } from '@/components/public/page-hero'
import { siteContact } from '@/data/site'

export function PrivacyPage() {
  return (
    <>
      <PageHero
        compact
        title="Privacy Policy"
        subtitle="How we handle personal data when you enquire or contact Shabnam Venue."
      />

      <article className="mx-auto max-w-3xl px-4 py-14 md:py-16">
        <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:p-10">
        <section className="space-y-4 text-sm leading-relaxed text-charcoal">
          <h2 className="font-display text-xl text-navy">What we collect</h2>
          <p className="text-muted">
            When you submit an enquiry or contact form, we collect the details you provide (such as name, email,
            phone, event information and preferences) so we can respond and plan your event.
          </p>

          <h2 className="font-display pt-2 text-xl text-navy">How we use it</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted">
            <li>To respond to enquiries and provide quotations</li>
            <li>To manage bookings and event coordination</li>
            <li>To meet legal and accounting obligations where applicable</li>
          </ul>

          <h2 className="font-display pt-2 text-xl text-navy">Retention</h2>
          <p className="text-muted">
            We keep enquiry and customer records for as long as needed to fulfil the purposes above and to comply
            with applicable law.
          </p>

          <h2 className="font-display pt-2 text-xl text-navy">Your rights</h2>
          <p className="rounded-md border border-border bg-white px-4 py-3 text-muted">
            <strong className="text-charcoal">Editable placeholder — pending owner approval:</strong> Full GDPR
            wording (lawful basis, data subject rights, complaints to the ICO, international transfers, etc.) will
            be inserted here once approved by the venue owner or their legal adviser.
          </p>

          <h2 className="font-display pt-2 text-xl text-navy">Contact</h2>
          <p className="text-muted">
            For privacy questions, email{' '}
            <a href={siteContact.emailHref} className="text-navy hover:text-gold">
              {siteContact.email}
            </a>
            . See also our{' '}
            <Link to="/terms" className="text-navy hover:text-gold">
              Terms & Conditions
            </Link>
            .
          </p>
        </section>
        </div>
      </article>
    </>
  )
}
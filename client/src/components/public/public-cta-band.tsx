import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { enquireCta, siteContact } from '@/data/site'

export function PublicCtaBand() {
  return (
    <section className="border-t border-black/10 bg-white px-4 py-16 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="public-tagline-italic text-[1.65rem] leading-snug text-charcoal sm:text-4xl md:text-5xl">
          Your Occasion Our Creation~
        </p>
        <p className="mt-4 text-sm text-muted">
          {siteContact.enquiryHours.weekdays} · {siteContact.enquiryHours.weekends}
        </p>
        <Link to={enquireCta.href} className="mt-8 inline-block">
          <Button variant="gold" size="lg" className="rounded-full px-10 uppercase tracking-wide">
            {enquireCta.label}
          </Button>
        </Link>
      </div>
    </section>
  )
}
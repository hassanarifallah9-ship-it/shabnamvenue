import { Link } from 'react-router-dom'
import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import { enquireCta } from '@/data/site'

/** Dark enquiry band — shabnamvenue.com/packages (PDF page 3). */
export function PackagesEnquiryBand() {
  return (
    <section className="bg-[#0c1322] px-4 py-12 text-white sm:px-6 sm:py-16 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <ReferenceSectionTitle title="Send an Enquiry Now" inverted className="font-display" />
        <p className="public-packages-body mt-4 text-white/80 sm:mt-5">
          Secure your date at Shabnam Venue for an unforgettable celebration.
        </p>
        <Link to={enquireCta.href} className="mt-7 block sm:mt-9 sm:inline-block">
          <span className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#1a6ae0] px-8 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[#155bc4] sm:h-12 sm:w-auto sm:px-10">
            Send Enquiry
          </span>
        </Link>
      </div>
    </section>
  )
}
import { Link } from 'react-router-dom'
import { CalendarCheck, ClipboardList, MessagesSquare } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  enquiryJourneyIntro,
  enquiryJourneySteps,
} from '@/data/company-journey'

const stepIcons: Record<(typeof enquiryJourneySteps)[number]['id'], LucideIcon> = {
  submit: ClipboardList,
  review: CalendarCheck,
  quote: MessagesSquare,
}

/** Company-wide “after enquiry” journey — use on /enquire, not on /contact. */
export function CompanyEnquiryJourneySection() {
  return (
    <section className="border-t border-black/[0.06] bg-[#ededed] px-4 py-10 sm:px-6 sm:py-12 md:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="text-center md:max-w-xl md:text-left">
          <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.15rem]">
            {enquiryJourneyIntro.title}
          </h2>
          <p className="public-packages-body mt-3">{enquiryJourneyIntro.body}</p>
        </div>

        <ol className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-3 sm:gap-5">
          {enquiryJourneySteps.map((step, index) => {
            const Icon = stepIcons[step.id]
            return (
              <li
                key={step.id}
                className="flex flex-col rounded-2xl border border-black/[0.08] bg-white/90 p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-charcoal">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="pt-1 text-xs font-semibold tabular-nums text-charcoal/50">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-sans text-base font-semibold tracking-tight text-charcoal">
                  {step.title}
                </h3>
                <p className="public-packages-body mt-2 flex-1 text-sm">{step.body}</p>
              </li>
            )
          })}
        </ol>

        <div className="mt-8 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-black/[0.08] bg-white/80 px-5 py-5 sm:flex-row sm:items-center sm:px-6 sm:py-6">
          <p className="public-packages-body text-sm text-charcoal/90">
            Questions before you enquire?{' '}
            <Link to="/contact" className="font-medium text-navy underline underline-offset-2">
              Contact us
            </Link>{' '}
            or explore{' '}
            <Link to="/packages" className="font-medium text-navy underline underline-offset-2">
              packages & pricing
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  )
}
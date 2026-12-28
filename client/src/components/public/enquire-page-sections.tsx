import { ReferenceSectionTitle } from '@/components/public/reference-section-title'
import { enquireFaqs } from '@/data/enquire-page'

function EnquireFaqDecor() {
  return (
    <div
      aria-hidden
      className="relative mx-auto mt-2 hidden aspect-square w-full max-w-[15rem] sm:max-w-[17rem] lg:mx-0 lg:mt-6 lg:block lg:max-w-none"
    >
      <div className="enquire-faq-glow absolute inset-[12%] rounded-full bg-gradient-to-br from-gold/25 via-gold/5 to-transparent" />
      <div className="enquire-faq-ring absolute inset-0 rounded-full border border-dashed border-gold/35" />
      <div className="enquire-faq-ring absolute inset-[18%] rounded-full border border-gold/20 opacity-80 [animation-duration:20s] [animation-direction:reverse]" />
      <div className="enquire-faq-float absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/40 bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:h-16 sm:w-16">
        <span className="font-display text-2xl italic text-gold sm:text-3xl">?</span>
      </div>
      <div className="enquire-faq-float absolute right-[8%] top-[18%] h-2.5 w-2.5 rounded-full bg-gold/70 [animation-delay:-1.5s]" />
      <div className="enquire-faq-float absolute bottom-[20%] left-[10%] h-2 w-2 rounded-full bg-charcoal/25 [animation-delay:-3s]" />
      <div className="booking-event-orbit absolute right-[14%] bottom-[28%] h-3 w-3 rounded-full border border-gold/50 bg-white" />
    </div>
  )
}

export function EnquireFaqSection() {
  return (
    <section className="border-t border-black/5 bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16">
      <div className="mx-auto grid max-w-6xl gap-8 sm:gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:items-start">
        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:gap-0">
          <ReferenceSectionTitle title="FAQs" align="left" />
          <p className="public-packages-body max-w-xs text-sm lg:mt-3">
            Quick answers before you send your enquiry.
          </p>
          <EnquireFaqDecor />
        </div>
        <dl className="divide-y divide-black/[0.06]">
          {enquireFaqs.map((faq) => (
            <div key={faq.question} className="py-5 first:pt-0 last:pb-0 sm:py-6">
              <dt className="public-packages-faq-q">{faq.question}</dt>
              <dd className="public-packages-body mt-2 max-w-prose">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PublicPageBanner } from '@/components/public/public-page-banner'
import { PublicVenueContactSection } from '@/components/public/public-venue-contact-section'
import {
  contactFormIntro,
  contactMapEmbedQuery,
  contactPageHero,
  contactVenueIntro,
} from '@/data/contact-page'
import { referenceAssets } from '@/data/reference-assets'
import { siteContact } from '@/data/site'
import { submitContactMessage } from '@/lib/public-api'
import { cn } from '@/lib/utils'

const contactSchema = z.object({
  firstName: z.string().min(1, 'Required').max(100),
  lastName: z.string().min(1, 'Required').max(100),
  email: z.string().email().max(255),
  message: z.string().min(10).max(5000),
})

type ContactFormValues = z.infer<typeof contactSchema>

const inputClass =
  'h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-charcoal shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/15'
const textareaClass =
  'min-h-32 w-full resize-y rounded-lg border border-black/15 bg-white px-3 py-2.5 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/15'
const labelClass = 'text-xs font-semibold uppercase tracking-wide text-charcoal/70'

const panelClass = 'overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm'
const panelHeadClass = 'border-b border-black/[0.06] bg-neutral-50/90 px-5 py-4 sm:px-6'
const panelBodyClass = 'px-5 py-5 sm:px-6 sm:py-6'

const btnPrimary =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-black px-8 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto'

function ContactFormPanel({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className={panelClass}>
      <div className={panelHeadClass}>
        <h3 className="font-sans text-lg font-semibold tracking-tight text-charcoal">{title}</h3>
        <p className="public-packages-body mt-1 text-sm">{description}</p>
      </div>
      <div className={panelBodyClass}>{children}</div>
    </div>
  )
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  })

  const onSubmit = async (data: ContactFormValues) => {
    setSubmitError(null)
    try {
      await submitContactMessage({
        name: `${data.firstName.trim()} ${data.lastName.trim()}`.trim(),
        email: data.email,
        message: data.message,
        subject: 'Website contact form',
      })
      setSubmitted(true)
      reset()
      document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch {
      setSubmitError('We could not send your message. Please try again or call us directly.')
    }
  }

  return (
    <div className="public-packages-page overflow-x-clip">
      <PublicPageBanner
        contactHero
        eyebrow={contactPageHero.eyebrow}
        title={contactPageHero.title}
        subtitle={contactPageHero.subtitle}
        imageSrc={referenceAssets.contact.hero}
        imageAlt="Wedding table styling at Shabnam Venue"
      />

      <section
        id="contact-form"
        className="scroll-mt-[var(--public-header-h)] bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:gap-14">
            <div className="min-w-0">
              <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.35rem]">
                {contactFormIntro.title}
              </h2>
              <p className="public-packages-body mt-3 max-w-lg">{contactFormIntro.subtitle}</p>
              <p className="mt-2 text-xs text-charcoal/70 sm:text-sm">
                For event dates and packages, use our{' '}
                <Link to="/enquire" className="font-medium text-navy underline underline-offset-2">
                  enquiry form
                </Link>
                .
              </p>

              <div className="mt-6 sm:mt-8">
                {submitted ? (
                  <ContactFormPanel
                    title="Message sent"
                    description="Thank you — we have received your message."
                  >
                    <p className="public-packages-body text-sm">
                      We will respond as soon as possible. For urgent questions, call{' '}
                      <a href={siteContact.phoneHref} className="font-medium text-navy underline">
                        {siteContact.phone}
                      </a>{' '}
                      or WhatsApp us.
                    </p>
                    <button
                      type="button"
                      className={cn(btnPrimary, 'mt-6')}
                      onClick={() => setSubmitted(false)}
                    >
                      Send another message
                    </button>
                  </ContactFormPanel>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <ContactFormPanel
                      title="Send a message"
                      description="We read every message and reply during enquiry hours."
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="First name" error={errors.firstName?.message}>
                          <input
                            id="firstName"
                            className={inputClass}
                            autoComplete="given-name"
                            {...register('firstName')}
                          />
                        </Field>
                        <Field label="Last name" error={errors.lastName?.message}>
                          <input
                            id="lastName"
                            className={inputClass}
                            autoComplete="family-name"
                            {...register('lastName')}
                          />
                        </Field>
                        <Field label="Email" error={errors.email?.message} className="sm:col-span-2">
                          <input
                            id="email"
                            type="email"
                            className={inputClass}
                            autoComplete="email"
                            {...register('email')}
                          />
                        </Field>
                        <Field label="Message" error={errors.message?.message} className="sm:col-span-2">
                          <textarea id="message" className={textareaClass} {...register('message')} />
                        </Field>
                      </div>
                      {submitError ? <p className="mt-4 text-sm text-danger">{submitError}</p> : null}
                      <div className="mt-6 border-t border-black/[0.06] pt-6">
                        <button type="submit" disabled={isSubmitting} className={btnPrimary}>
                          {isSubmitting ? 'Sending…' : 'Submit message'}
                        </button>
                      </div>
                    </ContactFormPanel>
                  </form>
                )}
              </div>
            </div>

            <aside className="flex min-w-0 flex-col gap-5 sm:gap-6 lg:sticky lg:top-[calc(var(--public-header-h)+1rem)] lg:self-start lg:gap-7">
              <img
                src={referenceAssets.contact.formMoss}
                alt="Shabnam Venue entrance with living wall signage"
                className="aspect-[16/10] w-full shrink-0 rounded-2xl object-cover shadow-md lg:aspect-[4/5] lg:max-h-[min(36rem,52vh)]"
                loading="lazy"
              />
              <div className="shrink-0 rounded-2xl border border-black/10 bg-neutral-50/90 p-5 shadow-sm sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">
                  Planning an event?
                </p>
                <p className="public-packages-body mt-2 text-sm">
                  Tell us your date, guest count, and package preference on the enquiry form for a faster
                  quote.
                </p>
                <Link
                  to="/enquire"
                  className={cn(btnPrimary, 'mt-4 no-underline sm:mt-5')}
                >
                  Enquire now
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <PublicVenueContactSection
        title={contactVenueIntro.title}
        body={contactVenueIntro.body}
        mapQuery={contactMapEmbedQuery}
      />
    </div>
  )
}

function Field({
  label,
  error,
  className,
  children,
}: {
  label: string
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <label className={labelClass}>{label}</label>
      {children}
      {error ? <p className="text-xs text-danger">{error}</p> : null}
    </div>
  )
}
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PublicPageBanner } from '@/components/public/public-page-banner'
import { contactMapEmbedQuery, contactPageHero } from '@/data/contact-page'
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

const fieldClass =
  'w-full border-0 border-b border-black/20 bg-transparent px-0 py-3 text-sm text-charcoal placeholder:text-charcoal/40 focus-visible:border-charcoal focus-visible:outline-none focus-visible:ring-0'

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
    } catch {
      setSubmitError('We could not send your message. Please try again or call us directly.')
    }
  }

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(contactMapEmbedQuery)}&output=embed`

  return (
    <div className="public-contact-page overflow-x-clip">
      <PublicPageBanner
        contactHero
        textPanel
        title={contactPageHero.title}
        lead={contactPageHero.lead}
        imageSrc={referenceAssets.contact.hero}
        imageAlt="Floral styling at Shabnam Venue"
      />

      {/* Form + moss wall image */}
      <section className="bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-10 md:grid-cols-2 md:gap-12 lg:gap-16">
          <div className="order-2 min-w-0 md:order-1">
            <img
              src={referenceAssets.contact.formMoss}
              alt="Shabnam Venue entrance with living wall signage"
              className="aspect-[4/5] w-full max-w-md rounded-xl object-cover shadow-sm sm:max-w-none sm:rounded-2xl md:aspect-[768/842] md:max-h-[42rem]"
              loading="lazy"
            />
          </div>

          <div className="order-1 min-w-0 md:order-2 md:py-2 lg:py-6">
            <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.35rem]">
              Get in touch
            </h2>

            {submitted ? (
              <p className="public-packages-body mt-8 max-w-md">
                Thank you — your message has been sent. We will respond as soon as possible.
              </p>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="mt-8 max-w-md space-y-1 sm:mt-10">
                <Field id="firstName" label="Name*" error={errors.firstName?.message}>
                  <input
                    id="firstName"
                    className={fieldClass}
                    placeholder="Name*"
                    autoComplete="given-name"
                    {...register('firstName')}
                  />
                </Field>
                <Field id="lastName" label="Last name*" error={errors.lastName?.message}>
                  <input
                    id="lastName"
                    className={fieldClass}
                    placeholder="Last name*"
                    autoComplete="family-name"
                    {...register('lastName')}
                  />
                </Field>
                <Field id="email" label="Email*" error={errors.email?.message}>
                  <input
                    id="email"
                    type="email"
                    className={fieldClass}
                    placeholder="Email*"
                    autoComplete="email"
                    {...register('email')}
                  />
                </Field>
                <Field id="message" label="Message*" error={errors.message?.message} className="pt-2">
                  <textarea
                    id="message"
                    rows={5}
                    className={cn(fieldClass, 'resize-y min-h-[8rem]')}
                    placeholder="Message*"
                    {...register('message')}
                  />
                </Field>
                {submitError ? <p className="pt-2 text-sm text-danger">{submitError}</p> : null}
                <div className="pt-6">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full min-w-[9rem] items-center justify-center rounded-full bg-black px-10 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 sm:w-auto"
                  >
                    {isSubmitting ? 'Sending…' : 'Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Address / contact band */}
      <section className="border-t border-black/[0.06] bg-[#ededed] px-4 py-10 sm:px-6 sm:py-12 md:py-14">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)_minmax(0,1fr)] md:items-start md:gap-8 lg:gap-12">
          <p className="public-tagline-italic text-2xl leading-tight text-charcoal sm:text-3xl md:text-[2rem] lg:text-[2.25rem]">
            Your Occasion Our Creation~
          </p>

          <div>
            <h3 className="text-sm font-semibold text-charcoal">Address</h3>
            <p className="public-packages-body mt-2 text-charcoal/85">{siteContact.address.full}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-charcoal">Contact</h3>
            <ul className="public-packages-body mt-2 space-y-1 text-charcoal/85">
              <li>
                <a href={siteContact.phoneHref} className="hover:text-navy">
                  {siteContact.phone}
                </a>
              </li>
              <li>
                <a href={siteContact.emailHref} className="underline underline-offset-2 hover:text-navy">
                  {siteContact.email}
                </a>
              </li>
            </ul>
            <a
              href={siteContact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center justify-center rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#20bd5a]"
            >
              WhatsApp Now
            </a>
          </div>
        </div>
      </section>

      {/* Outdoor photo + map */}
      <section className="bg-[#ededed] px-4 pb-10 sm:px-6 sm:pb-12 md:pb-14">
        <div className="mx-auto grid max-w-6xl gap-4 sm:gap-5 md:grid-cols-2 md:gap-6">
          <img
            src={referenceAssets.contact.mapSide}
            alt="Outdoor space at Shabnam Venue"
            className="aspect-[16/11] w-full rounded-xl object-cover sm:rounded-2xl md:aspect-[1440/913] md:min-h-[14rem]"
            loading="lazy"
          />
          <div className="overflow-hidden rounded-xl sm:rounded-2xl">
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
    </div>
  )
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string
  label: string
  error?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={className}>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? <p className="pt-1 text-xs text-danger">{error}</p> : null}
    </div>
  )
}
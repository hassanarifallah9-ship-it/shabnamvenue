import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { PageSkeleton } from '@/components/ui/skeleton'
import { CompanyEnquiryJourneySection } from '@/components/public/company-enquiry-journey-section'
import { EnquireFaqSection } from '@/components/public/enquire-page-sections'
import { PublicPageBanner } from '@/components/public/public-page-banner'
import { enquireFormIntro, enquirePageHero } from '@/data/enquire-page'
import { referenceAssets } from '@/data/reference-assets'
import { cn } from '@/lib/utils'
import { formatGbp } from '@/lib/format'
import { fetchVenuePackages, submitEnquiry, type VenuePackage } from '@/lib/public-api'
import {
  enquiryDefaults,
  enquiryFormSchema,
  parseEnquiryPayload,
  stepFieldGroups,
  stepMeta,
  type EnquiryFormValues,
} from './schema'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-danger">{message}</p>
}

const enquireInputClass =
  'h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-charcoal shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/15'
const enquireTextareaClass =
  'min-h-28 w-full resize-y rounded-lg border border-black/15 bg-white px-3 py-2.5 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/15'
const enquireLabelClass = 'text-xs font-semibold uppercase tracking-wide text-charcoal/70'

const enquirePanelClass = 'overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm'
const enquirePanelHeadClass = 'border-b border-black/[0.06] bg-neutral-50/90 px-5 py-4 sm:px-6'
const enquirePanelBodyClass = 'px-5 py-5 sm:px-6 sm:py-6'

const btnPrimary =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-black px-8 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto'
const btnOutline =
  'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-6 text-sm font-medium text-charcoal transition-colors hover:bg-neutral-50 disabled:opacity-50 sm:w-auto'

function EnquireStepper({
  step,
  steps,
}: {
  step: number
  steps: typeof stepMeta
}) {
  const progress = ((step + 1) / steps.length) * 100
  return (
    <nav aria-label="Enquiry progress" className="mt-6 sm:mt-8">
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-black/10">
        <div
          className="h-full rounded-full bg-charcoal transition-[width] duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <ol className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        {steps.map((item, index) => {
          const done = index < step
          const active = index === step
          return (
            <li
              key={item.id}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                active && 'bg-charcoal text-white',
                done && !active && 'bg-gold/20 text-charcoal',
                !active && !done && 'border border-black/10 bg-white text-charcoal/60'
              )}
            >
              <span
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px]',
                  active && 'bg-white/20',
                  done && !active && 'bg-white'
                )}
              >
                {done ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span className="max-w-[7.5rem] truncate sm:max-w-none">{item.title}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function EnquireFormPanel({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className={enquirePanelClass}>
      <div className={enquirePanelHeadClass}>
        <h3 className="font-sans text-lg font-semibold tracking-tight text-charcoal">{title}</h3>
        <p className="public-packages-body mt-1 text-sm">{description}</p>
      </div>
      <div className={enquirePanelBodyClass}>{children}</div>
    </div>
  )
}

const enquireHeroImage = referenceAssets.enquire.hero

function EnquirePageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <PublicPageBanner
      bookHero
      title={title}
      subtitle={subtitle}
      imageSrc={enquireHeroImage}
      imageAlt="Book an event at Shabnam Venue"
    />
  )
}

export function EnquirePage() {
  const { toast } = useToast()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [reference, setReference] = useState<string | null>(null)
  const [packages, setPackages] = useState<VenuePackage[]>([])

  const form = useForm<EnquiryFormValues>({
    // Zod v4 + RHF resolver typings can conflict; runtime validation remains correct
    resolver: zodResolver(enquiryFormSchema) as never,
    defaultValues: enquiryDefaults,
    mode: 'onBlur',
  })

  const {
    register,
    control,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = form

  useEffect(() => {
    let active = true
    fetchVenuePackages()
      .then((pkgs) => {
        if (!active) return
        setPackages(pkgs)
      })
      .catch(() => {
        toast({
          title: 'Unable to load enquiry options',
          description: 'Please refresh the page and try again.',
          variant: 'error',
        })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [toast])

  const expectedGuests = watch('expectedGuests')
  const packageSelectionType = watch('packageSelectionType')
  const selectedPackage = useMemo(() => {
    if (!['SILVER', 'GOLD', 'PLATINUM', 'SMALL_HALL'].includes(packageSelectionType)) return null
    return packages.find((p) => p.code === packageSelectionType) ?? null
  }, [packageSelectionType, packages])

  const capacityExceeded = Boolean(
    selectedPackage && expectedGuests > selectedPackage.capacityMax
  )

  useEffect(() => {
    if (selectedPackage) {
      setValue('venuePackageId', selectedPackage.id)
    } else {
      setValue('venuePackageId', '')
    }
  }, [selectedPackage, setValue])

  const goNext = async () => {
    const fields = stepFieldGroups[step]
    const ok = await trigger(fields)
    if (!ok) return

    if (step === 2 && capacityExceeded && !getValues('capacityWarningAck')) {
      toast({
        title: 'Guest capacity notice',
        description:
          'Your guest count exceeds this package capacity. Tick the acknowledgement to continue — our team will review your enquiry.',
        variant: 'warning',
      })
      return
    }

    setStep((s) => Math.min(s + 1, stepMeta.length - 1))
    document.getElementById('enquire-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const goBack = () => {
    setStep((s) => Math.max(s - 1, 0))
    document.getElementById('enquire-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const submitValues = async (values: EnquiryFormValues) => {
    try {
      setSubmitting(true)
      const nextValues: EnquiryFormValues = {
        ...values,
        capacityWarningAck: capacityExceeded ? true : values.capacityWarningAck,
      }
      const payload = parseEnquiryPayload(nextValues)
      const result = await submitEnquiry(payload)
      setReference(result.reference)
      toast({
        title: 'Enquiry submitted',
        description: `Reference ${result.reference}`,
        variant: 'success',
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      let message = 'Unable to submit enquiry'
      if (axios.isAxiosError(error)) {
        message =
          (error.response?.data as { error?: { message?: string } })?.error?.message ?? message
      }
      toast({ title: 'Submission failed', description: message, variant: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const onSubmit = handleSubmit((values) => void submitValues(values as EnquiryFormValues))

  if (loading) {
    return (
      <div className="public-packages-page overflow-x-clip">
        <EnquirePageHero title={enquirePageHero.title} subtitle={enquirePageHero.subtitle} />
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <PageSkeleton />
        </div>
      </div>
    )
  }

  if (reference) {
    return (
      <div className="public-packages-page overflow-x-clip">
        <EnquirePageHero title="Thank you" subtitle="Your enquiry has been received." />
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
          <div className={cn(enquirePanelClass, 'border-gold/40')}>
            <div className="space-y-4 px-6 py-8 text-center sm:px-8 sm:py-10">
              <Badge variant="gold" className="mx-auto">
                Enquiry received
              </Badge>
              <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl">
                Thank you for your enquiry!
              </h2>
              <p className="public-packages-body text-base">
                Reference: <span className="font-semibold text-navy">{reference}</span>
              </p>
              <div className="space-y-4 text-left text-sm text-charcoal/85">
                <p>
                  Our team will review your event requirements and contact you to discuss availability,
                  arrangements and pricing.
                </p>
                <p>
                  Submitting an enquiry does not reserve your date or confirm a booking. No payment is
                  required at this stage.
                </p>
                <p>
                  Deposits are arranged offline by BACS, cash at the venue, or card at the venue — never
                  through this website.
                </p>
              </div>
              <div className="flex flex-col justify-center gap-3 pt-4 sm:flex-row">
                <Link to="/" className={cn(btnOutline, 'no-underline')}>
                  Back to home
                </Link>
                <Link to="/contact" className={cn(btnPrimary, 'no-underline')}>
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>
        <CompanyEnquiryJourneySection />
      </div>
    )
  }

  const values = watch()

  return (
    <div className="public-packages-page overflow-x-clip">
      <EnquirePageHero title={enquirePageHero.title} subtitle={enquirePageHero.subtitle} />

      <section
        id="enquire-form"
        className="scroll-mt-[var(--public-header-h)] bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:gap-14">
            <div className="min-w-0">
              <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.35rem]">
                {enquireFormIntro.title}
              </h2>
              <p className="public-packages-body mt-3 max-w-lg">{enquireFormIntro.subtitle}</p>
              <p className="mt-2 text-xs text-charcoal/70 sm:text-sm">
                No account required. This form does not take payment — our team will review availability
                and prepare a quotation.
              </p>

              <EnquireStepper step={step} steps={stepMeta} />

              <form onSubmit={onSubmit} className="mt-6 space-y-6 sm:mt-8" noValidate>
                {step === 0 && (
                  <EnquireFormPanel
                    title="Event information"
                    description="Tell us about the occasion you are planning."
                  >
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="eventType" className={enquireLabelClass}>
                          Event type
                        </Label>
                        <Select id="eventType" className={enquireInputClass} {...register('eventType')}>
                  {['Wedding', 'Mehndi', 'Reception', 'Birthday', 'Corporate Event', 'Other'].map(
                    (type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    )
                  )}
                </Select>
                <FieldError message={errors.eventType?.message} />
              </div>
                      <div className="space-y-2">
                        <Label htmlFor="eventDate" className={enquireLabelClass}>
                          Preferred event date
                        </Label>
                        <Input
                          id="eventDate"
                          type="date"
                          className={enquireInputClass}
                          {...register('eventDate')}
                        />
                <FieldError message={errors.eventDate?.message} />
              </div>
                      <div className="space-y-2">
                        <Label htmlFor="expectedGuests" className={enquireLabelClass}>
                          Expected number of guests
                        </Label>
                        <Input
                          id="expectedGuests"
                          type="number"
                          min={1}
                          className={enquireInputClass}
                          {...register('expectedGuests', { valueAsNumber: true })}
                        />
                <FieldError message={errors.expectedGuests?.message} />
              </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label className={enquireLabelClass}>Time of day</Label>
                        <div className="mt-2 grid gap-3 sm:grid-cols-3">
                          {(
                            [
                              { value: 'MORNING', label: 'Morning', hint: 'Daytime slot' },
                              { value: 'EVENING', label: 'Evening', hint: 'Evening slot' },
                              { value: 'NIGHT', label: 'Night', hint: 'Night slot' },
                            ] as const
                          ).map((option) => (
                            <label
                              key={option.value}
                              className={cn(
                                'flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors',
                                values.eventTimeSlot === option.value
                                  ? 'border-gold bg-gold/10 shadow-sm'
                                  : 'border-black/10 bg-white hover:border-black/20'
                              )}
                            >
                      <input
                        type="radio"
                        value={option.value}
                        className="mt-1"
                        {...register('eventTimeSlot')}
                      />
                      <span>
                        <span className="block font-medium text-navy">{option.label}</span>
                        <span className="text-sm text-muted">{option.hint}</span>
                      </span>
                    </label>
                  ))}
                        </div>
                        <FieldError message={errors.eventTimeSlot?.message} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="eventDescription" className={enquireLabelClass}>
                          Short event description
                        </Label>
                        <textarea
                          id="eventDescription"
                          className={enquireTextareaClass}
                          {...register('eventDescription')}
                        />
                      </div>
                    </div>
                  </EnquireFormPanel>
                )}

                {step === 1 && (
                  <EnquireFormPanel
                    title="Your details"
                    description="How should we contact you about this enquiry?"
                  >
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="fullName" className={enquireLabelClass}>
                          Full name
                        </Label>
                        <Input id="fullName" className={enquireInputClass} {...register('fullName')} />
                <FieldError message={errors.fullName?.message} />
              </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className={enquireLabelClass}>
                          Email address
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          className={enquireInputClass}
                          {...register('email')}
                        />
                        <FieldError message={errors.email?.message} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone" className={enquireLabelClass}>
                          Phone number
                        </Label>
                        <Input id="phone" className={enquireInputClass} {...register('phone')} />
                        <FieldError message={errors.phone?.message} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="altPhone" className={enquireLabelClass}>
                          Alternative phone (optional)
                        </Label>
                        <Input id="altPhone" className={enquireInputClass} {...register('altPhone')} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="preferredContactMethod" className={enquireLabelClass}>
                          Preferred contact method
                        </Label>
                        <Select
                          id="preferredContactMethod"
                          className={enquireInputClass}
                          {...register('preferredContactMethod')}
                        >
                          <option value="PHONE">Phone</option>
                          <option value="EMAIL">Email</option>
                          <option value="WHATSAPP">WhatsApp</option>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address" className={enquireLabelClass}>
                          Address (optional)
                        </Label>
                        <Input id="address" className={enquireInputClass} {...register('address')} />
                      </div>
                    </div>
                  </EnquireFormPanel>
                )}

                {step === 2 && (
                  <EnquireFormPanel
                    title="Preferred venue package"
                    description="Select a package or ask us for advice. Hire rates are shown — optional extras are quoted separately."
                  >
                    <div className="space-y-4">
              <div className="grid gap-3">
                {packages.map((pkg) => (
                  <label
                    key={pkg.id}
                    className={cn(
                      'flex cursor-pointer gap-4 rounded-xl border p-4 transition-colors',
                      packageSelectionType === pkg.code
                        ? 'border-gold bg-gold/10 shadow-sm'
                        : 'border-black/10 bg-white hover:border-black/20'
                    )}
                  >
                    <input
                      type="radio"
                      className="mt-1"
                      value={pkg.code}
                      {...register('packageSelectionType')}
                    />
                    <div>
                      <p className="font-semibold text-navy">
                        {pkg.name}
                        {pkg.pricePence != null ? ` — ${formatGbp(pkg.pricePence)}` : ' — Contact for pricing'}
                      </p>
                      <p className="text-sm text-muted">
                        Up to {pkg.capacityMax} guests · {pkg.tagline}
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-charcoal">
                        {pkg.inclusions.slice(0, 4).map((inc) => (
                          <li key={inc.id}>
                            {inc.isIncluded ? '✓' : '✗'} {inc.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </label>
                ))}
                {[
                  { value: 'NOT_SURE', label: 'Not sure / need advice' },
                  { value: 'CUSTOM', label: 'Custom requirements' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={cn(
                      'flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors',
                      packageSelectionType === option.value
                        ? 'border-gold bg-gold/10 shadow-sm'
                        : 'border-black/10 bg-white hover:border-black/20'
                    )}
                  >
                    <input
                      type="radio"
                      className="mt-1"
                      value={option.value}
                      {...register('packageSelectionType')}
                    />
                    <span className="font-medium text-navy">{option.label}</span>
                  </label>
                ))}
              </div>

              {capacityExceeded && (
                <div className="rounded-md border border-warning/40 bg-warning/5 p-4 text-sm">
                  <p className="font-medium text-warning">
                    Your expected guest count ({expectedGuests}) exceeds the{' '}
                    {selectedPackage?.name} capacity of {selectedPackage?.capacityMax}.
                  </p>
                  <p className="mt-1 text-muted">
                    You may still continue. Our team will review suitability and advise on
                    alternatives — this does not confirm a booking.
                  </p>
                  <label className="mt-3 flex items-start gap-2">
                    <input type="checkbox" {...register('capacityWarningAck')} className="mt-1" />
                    <span>I understand and wish to continue with this enquiry.</span>
                  </label>
                </div>
              )}

              {(packageSelectionType === 'CUSTOM' || packageSelectionType === 'NOT_SURE') && (
                <div className="space-y-2">
                  <Label htmlFor="customPackageNotes" className={enquireLabelClass}>
                    Tell us more (optional)
                  </Label>
                  <textarea
                    id="customPackageNotes"
                    className={enquireTextareaClass}
                    {...register('customPackageNotes')}
                  />
                </div>
              )}
                    </div>
                  </EnquireFormPanel>
                )}

                {step === 3 && (
                  <EnquireFormPanel
                    title="Extra requirements"
                    description="See what is already included. If you need more, tell us in the note below."
                  >
                    <div className="space-y-6">
              <div>
                <p className="text-sm font-semibold text-navy">Already included with every event</p>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-charcoal">
                  <li>1 hall</li>
                  <li>1 bridal room</li>
                  <li>1 serving kitchen</li>
                  <li>2 security guards (1 male and 1 female)</li>
                </ul>
              </div>

              <p className="text-sm text-charcoal">
                <span className="font-semibold text-navy">Need something extra? (paid separately)</span>
                {' — '}
                if you need an extra room or extra security staff, those are also available. Write
                what you need below and we will confirm the price when we quote.
              </p>

              <div className="space-y-2">
                <Label htmlFor="facilitiesNotes" className={enquireLabelClass}>
                  Anything else to note?
                </Label>
                <textarea
                  id="facilitiesNotes"
                  className={enquireTextareaClass}
                  placeholder="e.g. extra room, extra security, or any other request"
                  {...register('facilitiesNotes')}
                />
              </div>
                    </div>
                  </EnquireFormPanel>
                )}

                {step === 4 && (
                  <EnquireFormPanel
                    title="Review & submit"
                    description="Check your details, then send your free enquiry. No booking or payment is made at this stage."
                  >
                    <div className="space-y-4 text-sm text-charcoal">
                      <div className="grid gap-3 rounded-xl border border-black/[0.06] bg-ivory/80 p-4 md:grid-cols-2">
                <p>
                  <span className="text-muted">Event:</span> {values.eventType} on {values.eventDate}
                </p>
                <p>
                  <span className="text-muted">Guests:</span> {values.expectedGuests}
                </p>
                <p>
                  <span className="text-muted">Slot:</span>{' '}
                  {values.eventTimeSlot === 'MORNING'
                    ? 'Morning'
                    : values.eventTimeSlot === 'NIGHT'
                      ? 'Night'
                      : 'Evening'}
                </p>
                <p>
                  <span className="text-muted">Package:</span> {values.packageSelectionType}
                </p>
                <p className="md:col-span-2">
                  <span className="text-muted">Contact:</span> {values.fullName} · {values.email} ·{' '}
                  {values.phone}
                </p>
              </div>

              <label className="flex items-start gap-2">
                <Controller
                  name="termsAccepted"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
                <span>
                  I accept the{' '}
                  <Link to="/terms" className="text-navy underline" target="_blank">
                    Terms & Conditions
                  </Link>
                  .
                </span>
              </label>
              <FieldError message={errors.termsAccepted?.message} />

              <label className="flex items-start gap-2">
                <Controller
                  name="privacyAccepted"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
                <span>
                  I accept the{' '}
                  <Link to="/privacy" className="text-navy underline" target="_blank">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              <FieldError message={errors.privacyAccepted?.message} />

              <label className="flex items-start gap-2">
                <Controller
                  name="nonBookingAcknowledged"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  )}
                />
                <span>
                  I understand this enquiry does not reserve a date, confirm a booking, or require
                  payment. Alcohol is strictly prohibited at Shabnam Venue.
                </span>
              </label>
                        <FieldError message={errors.nonBookingAcknowledged?.message} />
                    </div>
                  </EnquireFormPanel>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-black/[0.06] pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    className={btnOutline}
                    onClick={goBack}
                    disabled={step === 0 || submitting}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>
                  {step < stepMeta.length - 1 ? (
                    <button type="button" className={btnPrimary} onClick={() => void goNext()}>
                      Continue
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button type="submit" className={btnPrimary} disabled={submitting}>
                      {submitting ? 'Submitting…' : 'Submit enquiry'}
                    </button>
                  )}
                </div>
              </form>
            </div>

            <aside className="flex min-w-0 flex-col gap-5 sm:gap-6 lg:sticky lg:top-[calc(var(--public-header-h)+1rem)] lg:self-start lg:gap-7">
              <img
                src={referenceAssets.enquire.sideImage}
                alt="Elegant table styling at Shabnam Venue"
                className="aspect-[16/10] w-full shrink-0 rounded-2xl object-cover shadow-md lg:aspect-[4/5] lg:max-h-[min(36rem,52vh)]"
                loading="lazy"
              />
              <div className="shrink-0 rounded-2xl border border-black/10 bg-neutral-50/90 p-5 shadow-sm sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">
                  Need help?
                </p>
                <p className="public-packages-body mt-2 text-sm">
                  Call or WhatsApp if you prefer to speak to the team before completing the form.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <CompanyEnquiryJourneySection />
      <EnquireFaqSection />
    </div>
  )
}

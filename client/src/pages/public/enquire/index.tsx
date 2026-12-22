import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { PageSkeleton } from '@/components/ui/skeleton'
import {
  EnquireCtaBand,
  EnquireFaqSection,
  EnquireVenueSection,
} from '@/components/public/enquire-page-sections'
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    setStep((s) => Math.max(s - 1, 0))
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
          <Card className="border-gold/30 shadow-md">
            <CardHeader className="text-center">
              <Badge variant="gold" className="mx-auto mb-2">
                Enquiry received
              </Badge>
              <CardTitle className="font-display text-3xl">Thank you for your enquiry!</CardTitle>
              <CardDescription className="text-base">
                Reference number: <span className="font-semibold text-navy">{reference}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted">
              <p>
                Our team will review your event requirements and contact you to discuss availability,
                arrangements and pricing.
              </p>
              <p>
                Please note that submitting an enquiry does not reserve your event date or confirm a
                booking. No payment is required at this stage.
              </p>
              <p>
                When you are ready to proceed, deposits are arranged offline by BACS, cash at the
                venue, or card at the venue — never through this website.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-4">
                <Link to="/">
                  <Button variant="outline">Back to home</Button>
                </Link>
                <Link to="/contact">
                  <Button className="bg-[#176be0] text-white hover:bg-[#155bc4]">Contact us</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
        <EnquireVenueSection />
        <EnquireCtaBand />
      </div>
    )
  }

  const values = watch()

  return (
    <div className="public-packages-page overflow-x-clip">
      <EnquirePageHero title={enquirePageHero.title} subtitle={enquirePageHero.subtitle} />

      <section className="bg-white px-4 py-10 sm:px-6 sm:py-12 md:py-16 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-start gap-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-12 lg:gap-14 xl:gap-16">
          <div className="min-w-0">
            <h2 className="public-tagline-italic text-3xl text-charcoal sm:text-4xl md:text-[2.35rem]">
              {enquireFormIntro.title}
            </h2>
            <p className="public-packages-body mt-3 max-w-lg">{enquireFormIntro.subtitle}</p>
            <p className="mt-2 text-xs text-charcoal/70 sm:text-sm">
              No account required. This form does not take payment — our team will review
              availability and prepare a quotation.
            </p>

            <ol className="mb-6 mt-8 flex flex-wrap gap-2 sm:mb-8">
              {stepMeta.map((item, index) => (
                <li
                  key={item.id}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium sm:gap-2 sm:px-3 sm:text-xs',
                    index === step
                      ? 'bg-[#176be0] text-white'
                      : index < step
                        ? 'bg-[#176be0]/15 text-[#0c4a9c]'
                        : 'border border-border bg-white text-muted'
                  )}
                >
                  {index < step ? <Check className="h-3.5 w-3.5 shrink-0" /> : <span>{index + 1}</span>}
                  <span className="max-w-[9rem] truncate sm:max-w-none sm:whitespace-normal">
                    {item.title}
                  </span>
                </li>
              ))}
            </ol>

            <form onSubmit={onSubmit} className="space-y-6" noValidate>
        {step === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Event information</CardTitle>
              <CardDescription>Tell us about the occasion you are planning.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="eventType">Event type</Label>
                <Select id="eventType" {...register('eventType')}>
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
                <Label htmlFor="eventDate">Preferred event date</Label>
                <Input id="eventDate" type="date" {...register('eventDate')} />
                <FieldError message={errors.eventDate?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectedGuests">Expected number of guests</Label>
                <Input
                  id="expectedGuests"
                  type="number"
                  min={1}
                  {...register('expectedGuests', { valueAsNumber: true })}
                />
                <FieldError message={errors.expectedGuests?.message} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>Time of day</Label>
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
                      className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${
                        values.eventTimeSlot === option.value
                          ? 'border-gold bg-gold/5'
                          : 'border-border bg-white'
                      }`}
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
                <Label htmlFor="eventDescription">Short event description</Label>
                <textarea
                  id="eventDescription"
                  className="min-h-24 w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                  {...register('eventDescription')}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Your details</CardTitle>
              <CardDescription>How should we contact you about this enquiry?</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" {...register('fullName')} />
                <FieldError message={errors.fullName?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" {...register('email')} />
                <FieldError message={errors.email?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone number</Label>
                <Input id="phone" {...register('phone')} />
                <FieldError message={errors.phone?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="altPhone">Alternative phone (optional)</Label>
                <Input id="altPhone" {...register('altPhone')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferredContactMethod">Preferred contact method</Label>
                <Select id="preferredContactMethod" {...register('preferredContactMethod')}>
                  <option value="PHONE">Phone</option>
                  <option value="EMAIL">Email</option>
                  <option value="WHATSAPP">WhatsApp</option>
                </Select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address (optional)</Label>
                <Input id="address" {...register('address')} />
              </div>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Preferred venue package</CardTitle>
              <CardDescription>
                Select a package or ask us for advice. Prices shown are package hire rates —
                optional extras are quoted separately by our team.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                {packages.map((pkg) => (
                  <label
                    key={pkg.id}
                    className={`flex cursor-pointer gap-4 rounded-lg border p-4 ${
                      packageSelectionType === pkg.code
                        ? 'border-gold bg-gold/5'
                        : 'border-border bg-white'
                    }`}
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
                    className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${
                      packageSelectionType === option.value
                        ? 'border-gold bg-gold/5'
                        : 'border-border bg-white'
                    }`}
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
                  <Label htmlFor="customPackageNotes">Tell us more (optional)</Label>
                  <textarea
                    id="customPackageNotes"
                    className="min-h-24 w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                    {...register('customPackageNotes')}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Extra requirements</CardTitle>
              <CardDescription>
                See what is already included. If you need more, tell us in the note below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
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
                <Label htmlFor="facilitiesNotes">Anything else to note?</Label>
                <textarea
                  id="facilitiesNotes"
                  className="min-h-24 w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                  placeholder="e.g. extra room, extra security, or any other request"
                  {...register('facilitiesNotes')}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {step === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Review & submit</CardTitle>
              <CardDescription>
                Check your details, then send your free enquiry. No booking or payment is made at
                this stage.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid gap-3 rounded-lg bg-ivory p-4 md:grid-cols-2">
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
            </CardContent>
          </Card>
        )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={goBack}
                disabled={step === 0 || submitting}
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
              {step < stepMeta.length - 1 ? (
                <Button
                  type="button"
                  className="w-full bg-[#176be0] text-white hover:bg-[#155bc4] sm:w-auto"
                  onClick={() => void goNext()}
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="w-full bg-[#176be0] text-white hover:bg-[#155bc4] sm:w-auto"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting…' : 'Submit enquiry'}
                </Button>
              )}
            </div>
            </form>
          </div>

          <div className="min-w-0 md:sticky md:top-28 md:self-start">
            <img
              src={referenceAssets.enquire.sideImage}
              alt="Elegant table styling at Shabnam Venue"
              className="aspect-[4/5] w-full max-h-[28rem] rounded-xl object-cover shadow-sm sm:max-h-none sm:rounded-2xl md:aspect-[768/900] md:max-h-[44rem]"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <EnquireVenueSection />
      <EnquireCtaBand />
      <EnquireFaqSection />
    </div>
  )
}

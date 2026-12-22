import {
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import type { LucideIcon } from 'lucide-react'
import { CalendarDays, User, UtensilsCrossed, Wallet } from 'lucide-react'
import { adminModalAccentClass } from '@/components/admin/admin-detail-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SelectMenu } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/toast'
import {
  createAdminBooking,
  fetchBookingAvailability,
  type AdminBookingListItem,
  type BookingAvailabilityResponse,
  type BookingFoodCourse,
  type StaffPreference,
} from '@/lib/admin-api'
import {
  fetchCateringPackages,
  fetchMenuCatalog,
  fetchVenuePackages,
  type CateringPackage,
  type MenuCatalog,
  type MenuItem,
  type VenuePackage,
} from '@/lib/public-api'
import {
  canAddFoodPick,
  courseForMenuCategorySlug,
  CUSTOM_FOOD_PACKAGE_CODE,
  FOOD_PACKAGE_LIMITS,
  isFoodPackageSelectionComplete,
  packageMixSummary,
  type FoodPick,
} from '@/lib/booking-food-rules'
import { formatGbp } from '@/lib/format'
import { EVENT_TIME_SLOTS, slotLabel, type EventTimeSlot } from '@/lib/slots'
import { cn } from '@/lib/utils'

const EVENT_TYPES = [
  'Wedding',
  'Mehndi',
  'Reception',
  'Birthday',
  'Corporate Event',
  'Other',
]

const ETHNICITIES = [
  'Pakistani',
  'Indian',
  'Bangladeshi',
  'Arab',
  'African',
  'Caribbean',
  'White British',
  'Mixed',
  'Other',
]

const COURSE_SLUGS: Record<BookingFoodCourse, string[]> = {
  CANAPE: ['canapes'],
  STARTER: ['vegetarian-starters', 'non-vegetarian-starters'],
  PREMIUM_STARTER: ['premium-starters'],
  MAIN: [
    'meat-curries',
    'signature-chicken-curries',
    'signature-vegetable-curries',
    'biryani-pilau',
  ],
  PREMIUM_MAIN: ['premium-curries'],
  DESSERT: ['desserts'],
}

const COURSE_LIMIT_KEY: Record<
  BookingFoodCourse,
  'canape' | 'starter' | 'premiumStarter' | 'main' | 'premiumMain' | 'dessert'
> = {
  CANAPE: 'canape',
  STARTER: 'starter',
  PREMIUM_STARTER: 'premiumStarter',
  MAIN: 'main',
  PREMIUM_MAIN: 'premiumMain',
  DESSERT: 'dessert',
}

const COURSE_LABEL: Record<BookingFoodCourse, string> = {
  CANAPE: 'Canapés',
  STARTER: 'Starters',
  PREMIUM_STARTER: 'Premium starters',
  MAIN: 'Mains',
  PREMIUM_MAIN: 'Premium mains',
  DESSERT: 'Desserts',
}

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  addressLine1: '',
  venuePackageId: '',
  cateringPackageId: '',
  eventType: 'Wedding',
  eventDate: '',
  eventTimeSlot: 'EVENING' as EventTimeSlot,
  guestCount: '100',
  ethnicity: 'Pakistani',
  musicRequired: 'yes',
  staffPreference: 'MALE_AND_FEMALE' as StaffPreference,
  extraRoomsNeeded: '' as '' | 'yes' | 'no',
  extraRoomsCount: '',
  extraSecurityNeeded: '' as '' | 'yes' | 'no',
  extraSecurityCount: '',
  totalAmount: '',
  depositAmount: '',
  notesInternal: '',
  status: 'PROVISIONAL' as 'PROVISIONAL' | 'CONFIRMED',
}

const INVALID_CONTROL_CLASS =
  'border-danger focus-visible:border-danger focus-visible:ring-danger/40'

const CONTROL_CLASS =
  'h-10 rounded-lg border-black/15 bg-white text-sm text-black shadow-sm focus-visible:ring-2 focus-visible:ring-neutral-750/25'

function Field({
  label,
  htmlFor,
  children,
  className,
  invalid,
}: {
  label: string
  htmlFor?: string
  children: ReactNode
  className?: string
  invalid?: boolean
}) {
  const inputChild = isValidElement(children)
    ? (children as ReactElement<{ className?: string; 'aria-invalid'?: boolean }>)
    : null
  const control =
    inputChild && inputChild.type === Input
      ? cloneElement(inputChild, {
          className: cn(CONTROL_CLASS, inputChild.props.className, invalid && INVALID_CONTROL_CLASS),
          ...(invalid ? { 'aria-invalid': true as const } : {}),
        })
      : children

  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={htmlFor} className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {label}
      </Label>
      {control}
    </div>
  )
}

function FormSelect({
  id,
  value,
  onChange,
  options,
  invalid,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  invalid?: boolean
}) {
  return (
    <SelectMenu
      id={id}
      value={value}
      onChange={onChange}
      options={options}
      className={cn(
        invalid &&
          '[&_button]:border-danger [&_button]:ring-2 [&_button]:ring-danger/30 [&_button]:focus-visible:ring-danger/40'
      )}
    />
  )
}

function Section({
  id,
  icon: Icon,
  title,
  description,
  children,
  invalid,
}: {
  id?: string
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
  invalid?: boolean
}) {
  return (
    <section
      id={id}
      className={cn(
        'overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm ring-1 ring-black/[0.04]',
        invalid && 'border-danger ring-danger/25'
      )}
    >
      <div className="flex gap-3 border-b border-black/8 bg-neutral-50/90 px-4 py-3.5 sm:px-5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${adminModalAccentClass}`}
        >
          <Icon className="h-4 w-4" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold tracking-tight text-black">{title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">{description}</p>
        </div>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}

interface BookingCreateFormProps {
  onCancel: () => void
  onCreated: (booking: AdminBookingListItem) => void
  initialDate?: string
  initialTimeSlot?: EventTimeSlot
}

export function BookingCreateForm({
  onCancel,
  onCreated,
  initialDate,
  initialTimeSlot,
}: BookingCreateFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...(initialDate ? { eventDate: initialDate } : {}),
    ...(initialTimeSlot ? { eventTimeSlot: initialTimeSlot } : {}),
  }))
  const [availability, setAvailability] = useState<BookingAvailabilityResponse | null>(null)
  const [checkingSlot, setCheckingSlot] = useState(false)
  const [foodPicks, setFoodPicks] = useState<FoodPick[]>([])
  const [venuePackages, setVenuePackages] = useState<VenuePackage[]>([])
  const [cateringPackages, setCateringPackages] = useState<CateringPackage[]>([])
  const [menu, setMenu] = useState<MenuCatalog | null>(null)
  const [highlightFieldId, setHighlightFieldId] = useState<string | null>(null)

  useEffect(() => {
    setHighlightFieldId(null)
  }, [form, foodPicks])

  useEffect(() => {
    let active = true
    void Promise.all([fetchVenuePackages(), fetchCateringPackages(), fetchMenuCatalog()])
      .then(([vp, cp, m]) => {
        if (!active) return
        setVenuePackages(vp)
        setCateringPackages(cp)
        setMenu(m)
      })
      .catch(() => {
        if (!active) return
        toast({ title: 'Could not load booking form data', variant: 'error' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [toast])

  const selectedCatering = cateringPackages.find((p) => p.id === form.cateringPackageId)
  const limits = selectedCatering
    ? (FOOD_PACKAGE_LIMITS[selectedCatering.code] ?? null)
    : null
  const isCustomMenu = Boolean(limits?.unlimited)
  const foodMixHint = limits ? packageMixSummary(limits) : null

  const menuItemById = useMemo(() => {
    const map = new Map<string, { isVegetarian: boolean; isVegan: boolean }>()
    if (!menu) return map
    for (const cat of menu.categories) {
      for (const item of cat.items) {
        map.set(item.id, {
          isVegetarian: item.isVegetarian,
          isVegan: item.isVegan,
        })
      }
    }
    return map
  }, [menu])

  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.eventDate)) {
      setAvailability(null)
      return
    }
    let active = true
    setCheckingSlot(true)
    fetchBookingAvailability(form.eventDate)
      .then((data) => {
        if (active) setAvailability(data)
      })
      .catch(() => {
        if (active) setAvailability(null)
      })
      .finally(() => {
        if (active) setCheckingSlot(false)
      })
    return () => {
      active = false
    }
  }, [form.eventDate])

  const selectedSlotState = availability ? availability.slots[form.eventTimeSlot] : null
  const isSelectedSlotBooked = Boolean(selectedSlotState?.isBooked)

  const courseCounts = useMemo(() => {
    const counts: Record<BookingFoodCourse, number> = {
      CANAPE: 0,
      STARTER: 0,
      PREMIUM_STARTER: 0,
      MAIN: 0,
      PREMIUM_MAIN: 0,
      DESSERT: 0,
    }
    for (const pick of foodPicks) counts[pick.course] += 1
    return counts
  }, [foodPicks])

  const balancePreview = useMemo(() => {
    const total = Number(form.totalAmount)
    if (Number.isNaN(total)) return null
    return total
  }, [form.totalAmount])

  const showFoodRuleToast = (title: string, description: string) => {
    toast({ title, description, variant: 'error' })
  }

  const toggleFood = (menuItem: MenuItem, course: BookingFoodCourse) => {
    const exists = foodPicks.some((p) => p.menuItemId === menuItem.id)
    if (exists) {
      setFoodPicks((prev) => prev.filter((p) => p.menuItemId !== menuItem.id))
      return
    }
    if (!limits || !selectedCatering) return

    const check = canAddFoodPick(
      foodPicks,
      limits,
      selectedCatering.name,
      menuItem,
      course,
      menuItemById
    )
    if (!check.ok) {
      showFoodRuleToast(check.title, check.description)
      return
    }
    setFoodPicks((prev) => [...prev, { menuItemId: menuItem.id, course }])
  }

  const activeCourses = (Object.keys(COURSE_SLUGS) as BookingFoodCourse[]).filter((course) =>
    limits ? limits[COURSE_LIMIT_KEY[course]] > 0 : false
  )

  const goToField = (fieldId: string, message: string) => {
    setHighlightFieldId(fieldId)
    toast({ title: 'Complete this field', description: message, variant: 'error' })
    window.requestAnimationFrame(() => {
      const el = document.getElementById(fieldId)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      if (el instanceof HTMLElement) {
        el.focus({ preventScroll: true })
      }
    })
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()

    const requiredSteps: Array<{ id: string; message: string; fail: boolean }> = [
      {
        id: 'firstName',
        message: 'First name is required.',
        fail: !form.firstName.trim(),
      },
      {
        id: 'lastName',
        message: 'Last name is required.',
        fail: !form.lastName.trim(),
      },
      {
        id: 'email',
        message: 'Email is required.',
        fail: !form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()),
      },
      {
        id: 'phone',
        message: 'Phone number is required.',
        fail: !form.phone.trim() || form.phone.trim().length < 7,
      },
      {
        id: 'address',
        message: 'Address is required.',
        fail: !form.addressLine1.trim(),
      },
      {
        id: 'venuePackageId',
        message: 'Select a venue package.',
        fail: !form.venuePackageId,
      },
      {
        id: 'eventDate',
        message: 'Event date is required.',
        fail: !form.eventDate,
      },
      {
        id: 'guestCount',
        message: 'Enter guest count (minimum 1).',
        fail: !form.guestCount || Number(form.guestCount) < 1,
      },
      {
        id: 'extraRoomsNeeded',
        message: 'Choose Yes or No for extra rooms.',
        fail: form.extraRoomsNeeded !== 'yes' && form.extraRoomsNeeded !== 'no',
      },
      {
        id: 'extraRoomsCount',
        message: 'Enter how many extra rooms (at least 1).',
        fail:
          form.extraRoomsNeeded === 'yes' &&
          (!form.extraRoomsCount || Number(form.extraRoomsCount) < 1),
      },
      {
        id: 'extraSecurityNeeded',
        message: 'Choose Yes or No for extra security.',
        fail: form.extraSecurityNeeded !== 'yes' && form.extraSecurityNeeded !== 'no',
      },
      {
        id: 'extraSecurityCount',
        message: 'Enter how many extra security staff (at least 1).',
        fail:
          form.extraSecurityNeeded === 'yes' &&
          (!form.extraSecurityCount || Number(form.extraSecurityCount) < 1),
      },
      {
        id: 'cateringPackageId',
        message: 'Select a food package.',
        fail: !form.cateringPackageId,
      },
      {
        id: 'totalAmount',
        message: 'Enter the total amount.',
        fail: form.totalAmount === '' || Number.isNaN(Number(form.totalAmount)),
      },
      {
        id: 'depositAmount',
        message: 'Enter the deposit / security fee.',
        fail: form.depositAmount === '' || Number.isNaN(Number(form.depositAmount)),
      },
    ]

    for (const step of requiredSteps) {
      if (step.fail) {
        goToField(step.id, step.message)
        return
      }
    }

    if (isSelectedSlotBooked) {
      goToField(
        'eventTimeSlot',
        `This slot is already booked (${selectedSlotState?.confirmedBooking?.reference ?? ''}). Choose another date or slot.`
      )
      return
    }

    if (limits && selectedCatering) {
      const foodCheck = isFoodPackageSelectionComplete(
        foodPicks,
        limits,
        selectedCatering.name,
        menuItemById
      )
      if (!foodCheck.ok) {
        setHighlightFieldId('section-food')
        toast({
          title: foodCheck.title,
          description: foodCheck.description,
          variant: 'error',
        })
        document.getElementById('section-food')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }

    const extraRooms =
      form.extraRoomsNeeded === 'yes' ? Math.max(1, Number(form.extraRoomsCount)) : 0
    const extraSecurity =
      form.extraSecurityNeeded === 'yes' ? Math.max(1, Number(form.extraSecurityCount)) : 0
    const totalAmount = Number(form.totalAmount)
    const depositAmount = Number(form.depositAmount)

    setCreating(true)
    try {
      const created = await createAdminBooking({
        customer: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          addressLine1: form.addressLine1.trim() || undefined,
        },
        venuePackageId: form.venuePackageId,
        cateringPackageId: form.cateringPackageId || undefined,
        eventType: form.eventType,
        eventDate: form.eventDate,
        eventTimeSlot: form.eventTimeSlot,
        guestCount: Number(form.guestCount),
        ethnicity: form.ethnicity,
        musicRequired: form.musicRequired === 'yes',
        staffPreference: form.staffPreference,
        extraRooms,
        extraSecurity,
        foodSelections: foodPicks,
        totalAmount,
        depositAmount,
        notesInternal: form.notesInternal.trim() || undefined,
        status: form.status,
      })
      toast({ title: 'Booking created', description: created.reference, variant: 'success' })
      onCreated(created)
    } catch (err: unknown) {
      const message =
        typeof err === 'object' &&
        err &&
        'response' in err &&
        typeof (err as { response?: { data?: { error?: { message?: string } } } }).response?.data
          ?.error?.message === 'string'
          ? (err as { response: { data: { error: { message: string } } } }).response.data.error
              .message
          : 'Could not create booking.'
      toast({ title: 'Create failed', description: message, variant: 'error' })
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    )
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="flex w-full min-w-0 flex-col gap-5">
      <Section
        icon={User}
        title="Customer"
        description="Customer details are all required for this booking."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="First name"
            htmlFor="firstName"
            invalid={highlightFieldId === 'firstName'}
          >
            <Input
              id="firstName"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            />
          </Field>
          <Field label="Last name" htmlFor="lastName" invalid={highlightFieldId === 'lastName'}>
            <Input
              id="lastName"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            />
          </Field>
          <Field label="Email" htmlFor="email" invalid={highlightFieldId === 'email'}>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </Field>
          <Field label="Phone" htmlFor="phone" invalid={highlightFieldId === 'phone'}>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </Field>
          <Field
            label="Address"
            htmlFor="address"
            className="sm:col-span-2"
            invalid={highlightFieldId === 'address'}
          >
            <Input
              id="address"
              value={form.addressLine1}
              onChange={(e) => setForm((f) => ({ ...f, addressLine1: e.target.value }))}
            />
          </Field>
        </div>
      </Section>

      <Section
        icon={CalendarDays}
        title="Event"
        description="Package, date, slot and guest details."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Venue package"
            htmlFor="venuePackageId"
            invalid={highlightFieldId === 'venuePackageId'}
          >
            <FormSelect
              id="venuePackageId"
              value={form.venuePackageId}
              onChange={(venuePackageId) => setForm((f) => ({ ...f, venuePackageId }))}
              options={[
                { value: '', label: 'Select package' },
                ...venuePackages.map((p) => ({ value: p.id, label: p.name })),
              ]}
              invalid={highlightFieldId === 'venuePackageId'}
            />
          </Field>
          <Field label="Event type" htmlFor="eventType">
            <FormSelect
              id="eventType"
              value={form.eventType}
              onChange={(eventType) => setForm((f) => ({ ...f, eventType }))}
              options={EVENT_TYPES.map((t) => ({ value: t, label: t }))}
            />
          </Field>
          <Field label="Event date" htmlFor="eventDate" invalid={highlightFieldId === 'eventDate'}>
            <Input
              id="eventDate"
              type="date"
              value={form.eventDate}
              onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
            />
          </Field>
          <Field label="Slot" htmlFor="eventTimeSlot" invalid={highlightFieldId === 'eventTimeSlot'}>
            <FormSelect
              id="eventTimeSlot"
              value={form.eventTimeSlot}
              onChange={(eventTimeSlot) =>
                setForm((f) => ({
                  ...f,
                  eventTimeSlot: eventTimeSlot as EventTimeSlot,
                }))
              }
              options={EVENT_TIME_SLOTS.map((slot) => ({
                value: slot,
                label: `${slotLabel(slot)}${availability?.slots[slot].isBooked ? ' (Booked)' : ''}`,
              }))}
              invalid={highlightFieldId === 'eventTimeSlot'}
            />
          </Field>
          {form.eventDate ? (
            <div className="sm:col-span-2 rounded-lg border border-black/10 bg-neutral-50 p-3 text-xs">
              {checkingSlot ? (
                <p className="text-muted">Checking slot availability for {form.eventDate}…</p>
              ) : availability ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-3">
                    {EVENT_TIME_SLOTS.map((slotKey) => {
                      const info = availability.slots[slotKey]
                      const label = slotLabel(slotKey)
                      const isCurrent = form.eventTimeSlot === slotKey
                      return (
                        <div
                          key={slotKey}
                          className={cn(
                            'rounded border px-2.5 py-1.5',
                            info.isBooked
                              ? 'border-danger/30 bg-danger/10 text-danger'
                              : info.provisionalCount > 0
                                ? 'border-gold/40 bg-gold/15 text-gold-dark'
                                : 'border-success/25 bg-success/10 text-success',
                            isCurrent ? 'ring-1 ring-navy/30 font-semibold' : ''
                          )}
                        >
                          {label}:{' '}
                          {info.isBooked
                            ? `Booked (${info.confirmedBooking?.reference})`
                            : info.provisionalCount > 0
                              ? `${info.provisionalCount} provisional hold(s)`
                              : 'Available'}
                        </div>
                      )
                    })}
                  </div>
                  {isSelectedSlotBooked ? (
                    <p className="font-medium text-danger">
                      This date &amp; slot is already booked ({selectedSlotState?.confirmedBooking?.reference}).
                      Select another date or slot to proceed.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
          <Field label="Guest count" htmlFor="guestCount" invalid={highlightFieldId === 'guestCount'}>
            <Input
              id="guestCount"
              type="number"
              min={1}
              value={form.guestCount}
              onChange={(e) => setForm((f) => ({ ...f, guestCount: e.target.value }))}
            />
          </Field>
          <Field label="Ethnicity" htmlFor="ethnicity">
            <FormSelect
              id="ethnicity"
              value={form.ethnicity}
              onChange={(ethnicity) => setForm((f) => ({ ...f, ethnicity }))}
              options={ETHNICITIES.map((item) => ({ value: item, label: item }))}
            />
          </Field>
          <Field label="Music required" htmlFor="musicRequired">
            <FormSelect
              id="musicRequired"
              value={form.musicRequired}
              onChange={(musicRequired) => setForm((f) => ({ ...f, musicRequired }))}
              options={[
                { value: 'yes', label: 'Yes' },
                { value: 'no', label: 'No' },
              ]}
            />
          </Field>
          <Field label="Staff preference" htmlFor="staffPreference">
            <FormSelect
              id="staffPreference"
              value={form.staffPreference}
              onChange={(staffPreference) =>
                setForm((f) => ({
                  ...f,
                  staffPreference: staffPreference as StaffPreference,
                }))
              }
              options={[
                { value: 'MALE_AND_FEMALE', label: 'Male and female' },
                { value: 'MALE_ONLY', label: 'Male only' },
                { value: 'FEMALE_ONLY', label: 'Female only' },
              ]}
            />
          </Field>
          <Field
            label="Extra rooms required?"
            htmlFor="extraRoomsNeeded"
            invalid={highlightFieldId === 'extraRoomsNeeded'}
          >
            <FormSelect
              id="extraRoomsNeeded"
              value={form.extraRoomsNeeded}
              onChange={(extraRoomsNeeded) =>
                setForm((f) => ({
                  ...f,
                  extraRoomsNeeded: extraRoomsNeeded as '' | 'yes' | 'no',
                  extraRoomsCount: extraRoomsNeeded === 'yes' ? f.extraRoomsCount : '',
                }))
              }
              options={[
                { value: '', label: 'Choose…' },
                { value: 'no', label: 'No' },
                { value: 'yes', label: 'Yes' },
              ]}
              invalid={highlightFieldId === 'extraRoomsNeeded'}
            />
          </Field>
          {form.extraRoomsNeeded === 'yes' ? (
            <Field
              label="How many extra rooms?"
              htmlFor="extraRoomsCount"
              invalid={highlightFieldId === 'extraRoomsCount'}
            >
              <Input
                id="extraRoomsCount"
                type="number"
                min={1}
                value={form.extraRoomsCount}
                onChange={(e) => setForm((f) => ({ ...f, extraRoomsCount: e.target.value }))}
              />
            </Field>
          ) : (
            <div className="hidden sm:block" aria-hidden />
          )}
          <Field
            label="Extra security required?"
            htmlFor="extraSecurityNeeded"
            invalid={highlightFieldId === 'extraSecurityNeeded'}
          >
            <FormSelect
              id="extraSecurityNeeded"
              value={form.extraSecurityNeeded}
              onChange={(extraSecurityNeeded) =>
                setForm((f) => ({
                  ...f,
                  extraSecurityNeeded: extraSecurityNeeded as '' | 'yes' | 'no',
                  extraSecurityCount: extraSecurityNeeded === 'yes' ? f.extraSecurityCount : '',
                }))
              }
              options={[
                { value: '', label: 'Choose…' },
                { value: 'no', label: 'No' },
                { value: 'yes', label: 'Yes' },
              ]}
              invalid={highlightFieldId === 'extraSecurityNeeded'}
            />
          </Field>
          {form.extraSecurityNeeded === 'yes' ? (
            <Field
              label="How many extra security?"
              htmlFor="extraSecurityCount"
              invalid={highlightFieldId === 'extraSecurityCount'}
            >
              <Input
                id="extraSecurityCount"
                type="number"
                min={1}
                value={form.extraSecurityCount}
                onChange={(e) => setForm((f) => ({ ...f, extraSecurityCount: e.target.value }))}
              />
            </Field>
          ) : (
            <div className="hidden sm:block" aria-hidden />
          )}
        </div>
      </Section>

      <Section
        id="section-food"
        icon={UtensilsCrossed}
        title="Food"
        description="Food package and all required dishes must be selected."
        invalid={highlightFieldId === 'section-food'}
      >
        <Field
          label="Food package"
          htmlFor="cateringPackageId"
          className="max-w-none sm:max-w-md"
          invalid={
            highlightFieldId === 'cateringPackageId' || highlightFieldId === 'section-food'
          }
        >
          <FormSelect
            id="cateringPackageId"
            value={form.cateringPackageId}
            onChange={(cateringPackageId) => {
              setForm((f) => ({ ...f, cateringPackageId }))
              setFoodPicks([])
            }}
            options={[
              { value: '', label: 'Select food package' },
              ...cateringPackages.map((p) => ({
                value: p.id,
                label:
                  p.code === CUSTOM_FOOD_PACKAGE_CODE
                    ? p.name
                    : `${p.name} (${formatGbp(p.pricePence)} pp)`,
              })),
            ]}
            invalid={
              highlightFieldId === 'cateringPackageId' || highlightFieldId === 'section-food'
            }
          />
        </Field>

        {limits && menu ? (
          <div className="mt-5 space-y-6 border-t border-black/8 pt-5">
            <div className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-3.5 text-xs leading-relaxed text-neutral-600">
              {isCustomMenu ? (
                <>
                  <p className="font-semibold text-black">Custom menu</p>
                  <p className="mt-1.5">
                    {foodMixHint} Select any dishes from every category. No maximum per course.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-black">Package limits</p>
                  <p className="mt-1.5">
                    Canapés {limits.canape} · Starters {limits.starter}
                    {limits.premiumStarter ? ` (+${limits.premiumStarter} premium)` : ''} · Mains{' '}
                    {limits.main}
                    {limits.premiumMain ? ` (+${limits.premiumMain} premium)` : ''} · Desserts{' '}
                    {limits.dessert}
                  </p>
                  {foodMixHint ? <p className="mt-2 text-neutral-700">{foodMixHint}</p> : null}
                </>
              )}
            </div>

            {isCustomMenu
              ? [...menu.categories]
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((cat) => {
                    const course = courseForMenuCategorySlug(cat.slug)
                    if (!course || !cat.items.length) return null
                    const selectedInCat = cat.items.filter((item) =>
                      foodPicks.some((p) => p.menuItemId === item.id)
                    ).length
                    return (
                      <div key={cat.id}>
                        <h4 className="mb-3 text-sm font-semibold text-navy">
                          {cat.name}{' '}
                          <span className="font-normal text-muted">
                            ({selectedInCat} selected)
                          </span>
                        </h4>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {cat.items.map((item) => {
                            const checked = foodPicks.some((p) => p.menuItemId === item.id)
                            return (
                              <label
                                key={item.id}
                                className={cn(
                                  'flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 transition-colors',
                                  checked
                                    ? 'border-navy/30 bg-navy/[0.03]'
                                    : 'border-border bg-white hover:border-navy/20'
                                )}
                              >
                                <input
                                  type="checkbox"
                                  className="mt-0.5 h-4 w-4 shrink-0 accent-navy"
                                  checked={checked}
                                  onChange={() => toggleFood(item, course)}
                                />
                                <span className="min-w-0">
                                  <span className="block text-sm font-medium text-charcoal">
                                    {item.name}
                                  </span>
                                  <span className="mt-0.5 block text-xs text-muted">
                                    {item.description || cat.name}
                                    {item.isVegetarian || item.isVegan ? ' · Vegetarian' : ''}
                                  </span>
                                </span>
                              </label>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })
              : null}

            {!isCustomMenu
              ? activeCourses.map((course) => {
              const slugs = COURSE_SLUGS[course]
              const categories = menu.categories.filter((c) => slugs.includes(c.slug))
              if (!categories.length) return null
              const max = limits[COURSE_LIMIT_KEY[course]]
              return (
                <div key={course}>
                  <h4 className="mb-3 text-sm font-semibold text-navy">
                    {COURSE_LABEL[course]}{' '}
                    <span className="font-normal text-muted">
                      ({courseCounts[course]}/{max})
                    </span>
                  </h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {categories.flatMap((cat) =>
                      cat.items.map((item) => {
                        const checked = foodPicks.some((p) => p.menuItemId === item.id)
                        const addCheck =
                          !checked && limits && selectedCatering
                            ? canAddFoodPick(
                                foodPicks,
                                limits,
                                selectedCatering.name,
                                item,
                                course,
                                menuItemById
                              )
                            : { ok: true as const }
                        const selectionBlocked = !checked && !addCheck.ok
                        return (
                          <label
                            key={item.id}
                            className={cn(
                              'flex items-start gap-3 rounded-md border px-3 py-2.5 transition-colors',
                              checked
                                ? 'cursor-pointer border-navy/30 bg-navy/[0.03]'
                                : selectionBlocked
                                  ? 'cursor-not-allowed border-border bg-ivory/50 opacity-60'
                                  : 'cursor-pointer border-border bg-white hover:border-navy/20'
                            )}
                            onClick={(e) => {
                              if (!selectionBlocked) return
                              e.preventDefault()
                              if (!addCheck.ok) {
                                showFoodRuleToast(addCheck.title, addCheck.description)
                              }
                            }}
                          >
                            <input
                              type="checkbox"
                              className="mt-0.5 h-4 w-4 shrink-0 accent-navy disabled:cursor-not-allowed"
                              checked={checked}
                              disabled={selectionBlocked}
                              onChange={() => toggleFood(item, course)}
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-medium text-charcoal">
                                {item.name}
                              </span>
                              <span className="mt-0.5 block text-xs text-muted">
                                {cat.name}
                                {item.isVegetarian || item.isVegan ? ' · Vegetarian' : ''}
                              </span>
                            </span>
                          </label>
                        )
                      })
                    )}
                  </div>
                </div>
              )
            })
              : null}
          </div>
        ) : (
          <p className="mt-4 text-sm text-neutral-500">
            Select a food package to choose starters, mains and desserts.
          </p>
        )}
      </Section>

      <Section
        icon={Wallet}
        title="Money"
        description="Admin enters total and deposit / security fee. Balance is calculated automatically."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Total amount (£)"
            htmlFor="totalAmount"
            invalid={highlightFieldId === 'totalAmount'}
          >
            <Input
              id="totalAmount"
              type="number"
              min={0}
              step="0.01"
              value={form.totalAmount}
              onChange={(e) => setForm((f) => ({ ...f, totalAmount: e.target.value }))}
            />
          </Field>
          <Field
            label="Deposit / security fee (£)"
            htmlFor="depositAmount"
            invalid={highlightFieldId === 'depositAmount'}
          >
            <Input
              id="depositAmount"
              type="number"
              min={0}
              step="0.01"
              value={form.depositAmount}
              onChange={(e) => setForm((f) => ({ ...f, depositAmount: e.target.value }))}
            />
          </Field>
          <Field label="Status" htmlFor="status">
            <FormSelect
              id="status"
              value={form.status}
              onChange={(status) =>
                setForm((f) => ({
                  ...f,
                  status: status as 'PROVISIONAL' | 'CONFIRMED',
                }))
              }
              options={[
                { value: 'PROVISIONAL', label: 'Provisional' },
                { value: 'CONFIRMED', label: 'Confirmed' },
              ]}
            />
          </Field>
          <div className="flex items-end">
            <p className="flex h-10 w-full items-center rounded-lg border border-black/10 bg-neutral-50 px-3 text-sm text-charcoal">
              Balance:{' '}
              <span className="font-semibold text-navy">
                {balancePreview == null ? '—' : formatGbp(Math.round(balancePreview * 100))}
              </span>
            </p>
          </div>
          <Field
            label="Internal notes (optional)"
            htmlFor="notesInternal"
            className="sm:col-span-2"
          >
            <textarea
              id="notesInternal"
              className="min-h-24 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-charcoal shadow-sm placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-750/25"
              value={form.notesInternal}
              onChange={(e) => setForm((f) => ({ ...f, notesInternal: e.target.value }))}
            />
          </Field>
        </div>
      </Section>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-black/10 pt-5 sm:gap-3">
        <Button
          type="button"
          variant="outline"
          className="rounded-lg border-black/15"
          disabled={creating}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="gold"
          className="rounded-lg"
          disabled={creating || checkingSlot || isSelectedSlotBooked}
        >
          {creating ? 'Saving…' : isSelectedSlotBooked ? 'Slot already booked' : 'Create booking'}
        </Button>
      </div>
    </form>
  )
}

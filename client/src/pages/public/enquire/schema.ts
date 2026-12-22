import { z } from 'zod'
import type { CreateEnquiryPayload } from '@/lib/public-api'

const facilityRequestSchema = z.object({
  facilityId: z.string().min(1),
  quantity: z.number().int().min(1).max(500).default(1),
  notes: z.string().max(500).optional(),
})

export const enquiryFormSchema = z.object({
  eventType: z.enum(['Wedding', 'Mehndi', 'Reception', 'Birthday', 'Corporate Event', 'Other']),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date'),
  eventTimeSlot: z.enum(['MORNING', 'EVENING', 'NIGHT'], { message: 'Choose morning, evening or night' }),
  expectedGuests: z.coerce.number().int().min(1).max(1000),
  eventDescription: z.string().max(2000).optional(),

  fullName: z.string().min(2).max(200),
  email: z.string().email().max(255),
  phone: z.string().min(7).max(30),
  altPhone: z.string().max(30).optional(),
  address: z.string().max(500).optional(),
  preferredContactMethod: z.enum(['PHONE', 'EMAIL', 'WHATSAPP']),

  packageSelectionType: z.enum(['SILVER', 'GOLD', 'PLATINUM', 'SMALL_HALL', 'NOT_SURE', 'CUSTOM']),
  venuePackageId: z.string().optional(),
  capacityWarningAck: z.boolean().optional(),
  customPackageNotes: z.string().max(2000).optional(),

  cateringPackageId: z.string().optional(),
  estimatedAdultGuests: z.union([z.coerce.number().int().min(0).max(1000), z.literal('')]).optional(),
  estimatedChildGuests: z.union([z.coerce.number().int().min(0).max(1000), z.literal('')]).optional(),
  preferredCategoryIds: z.array(z.string()).optional(),
  preferredMenuItemIds: z.array(z.string()).optional(),
  vegetarianRequirements: z.string().max(2000).optional(),
  veganRequirements: z.string().max(2000).optional(),
  dietaryRequirements: z.string().max(2000).optional(),
  allergyNotes: z.string().max(2000).optional(),

  facilityRequests: z.array(facilityRequestSchema).optional(),
  facilitiesNotes: z.string().max(2000).optional(),

  seatingArrangement: z.string().max(255).optional(),
  stageRequirements: z.string().max(2000).optional(),
  decorationsPreferences: z.string().max(2000).optional(),
  themeColourPreferences: z.string().max(255).optional(),
  soundLightingNotes: z.string().max(2000).optional(),
  separateSeatingNotes: z.string().max(2000).optional(),
  specialRequirements: z.string().max(2000).optional(),

  termsAccepted: z.boolean(),
  privacyAccepted: z.boolean(),
  nonBookingAcknowledged: z.boolean(),
})
  .superRefine((data, ctx) => {
    if (!data.termsAccepted) {
      ctx.addIssue({ code: 'custom', path: ['termsAccepted'], message: 'You must accept the Terms and Conditions' })
    }
    if (!data.privacyAccepted) {
      ctx.addIssue({ code: 'custom', path: ['privacyAccepted'], message: 'You must accept the Privacy Policy' })
    }
    if (!data.nonBookingAcknowledged) {
      ctx.addIssue({
        code: 'custom',
        path: ['nonBookingAcknowledged'],
        message: 'Please acknowledge that this enquiry is not a confirmed booking',
      })
    }
  })

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>

export const enquiryDefaults: EnquiryFormValues = {
  eventType: 'Wedding',
  eventDate: '',
  eventTimeSlot: 'EVENING',
  expectedGuests: 100,
  eventDescription: '',
  fullName: '',
  email: '',
  phone: '',
  altPhone: '',
  address: '',
  preferredContactMethod: 'EMAIL',
  packageSelectionType: 'NOT_SURE',
  venuePackageId: '',
  capacityWarningAck: false,
  customPackageNotes: '',
  cateringPackageId: '',
  estimatedAdultGuests: '',
  estimatedChildGuests: '',
  preferredCategoryIds: [],
  preferredMenuItemIds: [],
  vegetarianRequirements: '',
  veganRequirements: '',
  dietaryRequirements: '',
  allergyNotes: '',
  facilityRequests: [],
  facilitiesNotes: '',
  seatingArrangement: '',
  stageRequirements: '',
  decorationsPreferences: '',
  themeColourPreferences: '',
  soundLightingNotes: '',
  separateSeatingNotes: '',
  specialRequirements: '',
  termsAccepted: false,
  privacyAccepted: false,
  nonBookingAcknowledged: false,
}

export const stepMeta = [
  { id: 'event', title: 'Event' },
  { id: 'customer', title: 'Customer' },
  { id: 'package', title: 'Package' },
  { id: 'facilities', title: 'Extras' },
  { id: 'review', title: 'Review' },
] as const

export const stepFieldGroups: (keyof EnquiryFormValues)[][] = [
  [
    'eventType',
    'eventDate',
    'eventTimeSlot',
    'expectedGuests',
    'eventDescription',
  ],
  ['fullName', 'email', 'phone', 'altPhone', 'address', 'preferredContactMethod'],
  ['packageSelectionType', 'venuePackageId', 'capacityWarningAck', 'customPackageNotes'],
  ['facilityRequests', 'facilitiesNotes'],
  ['termsAccepted', 'privacyAccepted', 'nonBookingAcknowledged'],
]

function optionalNumber(value: unknown): number | undefined {
  if (value === '' || value === undefined || value === null) return undefined
  const n = Number(value)
  return Number.isFinite(n) ? n : undefined
}

export function parseEnquiryPayload(values: EnquiryFormValues): CreateEnquiryPayload {
  const parsed = enquiryFormSchema.parse(values)

  return {
    eventType: parsed.eventType,
    eventDate: parsed.eventDate,
    eventTimeSlot: parsed.eventTimeSlot,
    expectedGuests: parsed.expectedGuests,
    eventDescription: parsed.eventDescription || undefined,
    fullName: parsed.fullName,
    email: parsed.email,
    phone: parsed.phone,
    altPhone: parsed.altPhone || undefined,
    address: parsed.address || undefined,
    preferredContactMethod: parsed.preferredContactMethod,
    packageSelectionType: parsed.packageSelectionType,
    venuePackageId: parsed.venuePackageId || undefined,
    capacityWarningAck: parsed.capacityWarningAck || undefined,
    customPackageNotes: parsed.customPackageNotes || undefined,
    cateringPackageId: parsed.cateringPackageId || undefined,
    estimatedAdultGuests: optionalNumber(parsed.estimatedAdultGuests),
    estimatedChildGuests: optionalNumber(parsed.estimatedChildGuests),
    preferredCategoryIds:
      parsed.preferredCategoryIds && parsed.preferredCategoryIds.length > 0
        ? parsed.preferredCategoryIds
        : undefined,
    preferredMenuItemIds:
      parsed.preferredMenuItemIds && parsed.preferredMenuItemIds.length > 0
        ? parsed.preferredMenuItemIds
        : undefined,
    vegetarianRequirements: parsed.vegetarianRequirements || undefined,
    veganRequirements: parsed.veganRequirements || undefined,
    dietaryRequirements: parsed.dietaryRequirements || undefined,
    allergyNotes: parsed.allergyNotes || undefined,
    facilityRequests:
      parsed.facilityRequests && parsed.facilityRequests.length > 0
        ? parsed.facilityRequests
        : undefined,
    facilitiesNotes: parsed.facilitiesNotes || undefined,
    seatingArrangement: parsed.seatingArrangement || undefined,
    stageRequirements: parsed.stageRequirements || undefined,
    decorationsPreferences: parsed.decorationsPreferences || undefined,
    themeColourPreferences: parsed.themeColourPreferences || undefined,
    soundLightingNotes: parsed.soundLightingNotes || undefined,
    separateSeatingNotes: parsed.separateSeatingNotes || undefined,
    specialRequirements: parsed.specialRequirements || undefined,
    termsAccepted: true,
    privacyAccepted: true,
    nonBookingAcknowledged: true,
  }
}
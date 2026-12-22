import { z } from 'zod';

const facilityRequestSchema = z.object({
  facilityId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(500).default(1),
  notes: z.string().max(500).optional(),
});

export const createEnquirySchema = z.object({
  eventType: z.enum([
    'Wedding',
    'Mehndi',
    'Reception',
    'Birthday',
    'Corporate Event',
    'Other',
  ]),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  eventTimeSlot: z.enum(['MORNING', 'EVENING', 'NIGHT']),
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
  estimatedAdultGuests: z.coerce.number().int().min(0).max(1000).optional(),
  estimatedChildGuests: z.coerce.number().int().min(0).max(1000).optional(),
  preferredCategoryIds: z.array(z.string()).max(50).optional(),
  preferredMenuItemIds: z.array(z.string()).max(200).optional(),
  vegetarianRequirements: z.string().max(2000).optional(),
  veganRequirements: z.string().max(2000).optional(),
  dietaryRequirements: z.string().max(2000).optional(),
  allergyNotes: z.string().max(2000).optional(),

  facilityRequests: z.array(facilityRequestSchema).max(50).optional(),
  facilitiesNotes: z.string().max(2000).optional(),

  seatingArrangement: z.string().max(255).optional(),
  stageRequirements: z.string().max(2000).optional(),
  decorationsPreferences: z.string().max(2000).optional(),
  themeColourPreferences: z.string().max(255).optional(),
  soundLightingNotes: z.string().max(2000).optional(),
  separateSeatingNotes: z.string().max(2000).optional(),
  specialRequirements: z.string().max(2000).optional(),

  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms and Conditions' }),
  }),
  privacyAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Privacy Policy' }),
  }),
  nonBookingAcknowledged: z.literal(true, {
    errorMap: () => ({
      message: 'Please acknowledge that this enquiry is not a confirmed booking',
    }),
  }),
});

export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;

export const listEnquiriesQuerySchema = z.object({
  status: z
    .enum(['NEW', 'IN_REVIEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'CONVERTED'])
    .optional(),
  q: z.string().max(200).optional(),
});

export type ListEnquiriesQuery = z.infer<typeof listEnquiriesQuerySchema>;

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(['NEW', 'IN_REVIEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'CONVERTED']),
});

export type UpdateEnquiryStatusInput = z.infer<typeof updateEnquiryStatusSchema>;

export const contactMessageSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email().max(255),
  phone: z.string().max(30).optional(),
  subject: z.string().max(255).optional(),
  message: z.string().min(10).max(5000),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

import { z } from 'zod';

const foodSelectionSchema = z.object({
  menuItemId: z.string().min(1),
  course: z.enum([
    'CANAPE',
    'STARTER',
    'PREMIUM_STARTER',
    'MAIN',
    'PREMIUM_MAIN',
    'DESSERT',
  ]),
});

const customerCreateSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().max(255),
  phone: z.string().min(7).max(30),
  altPhone: z.string().max(30).optional(),
  addressLine1: z.string().max(255).optional(),
  addressLine2: z.string().max(255).optional(),
  city: z.string().max(100).optional(),
  county: z.string().max(100).optional(),
  postcode: z.string().max(20).optional(),
  notesInternal: z.string().max(5000).optional(),
});

export const createBookingSchema = z
  .object({
    customerId: z.string().min(1).optional(),
    customer: customerCreateSchema.optional(),
    enquiryId: z.string().min(1).optional(),

    venuePackageId: z.string().min(1),
    cateringPackageId: z.string().min(1).optional(),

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
    guestCount: z.coerce.number().int().min(1).max(1000),

    ethnicity: z.enum([
      'Pakistani',
      'Indian',
      'Bangladeshi',
      'Arab',
      'African',
      'Caribbean',
      'White British',
      'Mixed',
      'Other',
    ]),
    musicRequired: z.boolean(),
    staffPreference: z.enum(['MALE_AND_FEMALE', 'MALE_ONLY', 'FEMALE_ONLY']),

    extraRooms: z.coerce.number().int().min(0).max(50).default(0),
    extraSecurity: z.coerce.number().int().min(0).max(50).default(0),

    foodSelections: z.array(foodSelectionSchema).max(100).default([]),

    /** Admin-entered amounts in pounds (converted to pence server-side). */
    totalAmount: z.coerce.number().min(0).max(1_000_000),
    depositAmount: z.coerce.number().min(0).max(1_000_000),

    notesInternal: z.string().max(5000).optional(),
    status: z.enum(['PROVISIONAL', 'CONFIRMED']).default('PROVISIONAL'),
  })
  .superRefine((data, ctx) => {
    if (!data.customerId && !data.customer) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide customerId or customer details',
        path: ['customerId'],
      });
    }
  });

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const listBookingsQuerySchema = z.object({
  status: z.enum(['PROVISIONAL', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  q: z.string().max(200).optional(),
});

export type ListBookingsQuery = z.infer<typeof listBookingsQuerySchema>;

export const updateBookingStatusSchema = z.object({
  status: z.enum(['PROVISIONAL', 'CONFIRMED', 'CANCELLED', 'COMPLETED']),
  notesInternal: z.string().max(5000).optional(),
});

export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

export const availabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
});

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;

export const calendarQuerySchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format').optional(),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format').optional(),
});

export type CalendarQuery = z.infer<typeof calendarQuerySchema>;

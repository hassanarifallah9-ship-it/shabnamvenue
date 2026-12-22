import {
  BookingFoodCourse,
  BookingStatus,
  EnquiryStatus,
  EventTimeSlot,
  PaymentStatus,
  PaymentType,
  Prisma,
} from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { createAuditLog } from '../../services/audit.service';
import {
  CreateBookingInput,
  ListBookingsQuery,
  UpdateBookingStatusInput,
} from './booking.validation';
import {
  courseAllowsCategorySlug,
  courseForMenuCategorySlug,
  courseLimitKey,
  FOOD_PACKAGE_LIMITS,
  isCustomFoodPackage,
  isFoodPackageCode,
} from './booking.food-rules';
import { slotLabel } from './booking.slots';
import { ensureAutoInvoiceForConfirmedBooking } from '../invoices/invoice.service';
import {
  allocateDocumentSequence,
  formatBookingReference,
} from '../../services/document-numbers';

function poundsToPence(amount: number): number {
  return Math.round(amount * 100);
}

type EventPaymentSlice = {
  type: PaymentType;
  status: PaymentStatus;
  amountPence: number;
};

function eventPaidPence(payments: EventPaymentSlice[]): number {
  return payments
    .filter(
      (p) =>
        p.status === PaymentStatus.VERIFIED &&
        (p.type === PaymentType.BALANCE || p.type === PaymentType.OTHER)
    )
    .reduce((acc, p) => acc + p.amountPence, 0);
}

function eventBalanceDuePence(totalAmountPence: number, payments: EventPaymentSlice[]): number {
  return Math.max(0, totalAmountPence - eventPaidPence(payments));
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dayDateRange(dateStr: string): { gte: Date; lte: Date } {
  return {
    gte: new Date(`${dateStr}T00:00:00.000Z`),
    lte: new Date(`${dateStr}T23:59:59.999Z`),
  };
}

async function assertSlotAvailable(
  db: Prisma.TransactionClient | typeof prisma,
  eventDate: Date,
  eventTimeSlot: EventTimeSlot,
  excludeBookingId?: string
): Promise<void> {
  const dateKey = toDateKey(eventDate);
  const conflict = await db.booking.findFirst({
    where: {
      eventDate: dayDateRange(dateKey),
      eventTimeSlot,
      status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
      ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
    },
    select: { id: true, reference: true },
  });

  if (conflict) {
    throw new AppError(
      409,
      'SLOT_ALREADY_BOOKED',
      `The ${slotLabel(eventTimeSlot)} slot on ${dateKey} is already booked (${conflict.reference}). Please choose another date or slot.`
    );
  }
}

async function resolveCustomerId(
  tx: Prisma.TransactionClient,
  input: CreateBookingInput
): Promise<string> {
  if (input.customerId) {
    const existing = await tx.customer.findUnique({ where: { id: input.customerId } });
    if (!existing || existing.status === 'ARCHIVED') {
      throw new AppError(400, 'INVALID_CUSTOMER', 'Customer not found or archived');
    }
    return existing.id;
  }

  const customer = input.customer!;
  const email = customer.email.toLowerCase();
  const existingByEmail = await tx.customer.findUnique({ where: { email } });
  if (existingByEmail) {
    return existingByEmail.id;
  }

  const created = await tx.customer.create({
    data: {
      firstName: customer.firstName.trim(),
      lastName: customer.lastName.trim(),
      email,
      phone: customer.phone.trim(),
      altPhone: customer.altPhone?.trim() || null,
      addressLine1: customer.addressLine1?.trim() || null,
      addressLine2: customer.addressLine2?.trim() || null,
      city: customer.city?.trim() || null,
      county: customer.county?.trim() || null,
      postcode: customer.postcode?.trim() || null,
      notesInternal: customer.notesInternal?.trim() || null,
    },
  });
  return created.id;
}

async function validateFoodSelections(
  cateringPackageId: string | undefined,
  selections: CreateBookingInput['foodSelections']
) {
  if (!cateringPackageId) {
    if (selections.length > 0) {
      throw new AppError(
        400,
        'FOOD_PACKAGE_REQUIRED',
        'Select a food package before choosing dishes'
      );
    }
    return;
  }

  const catering = await prisma.cateringPackage.findFirst({
    where: { id: cateringPackageId, isActive: true },
  });
  if (!catering) {
    throw new AppError(400, 'INVALID_CATERING', 'Selected food package is not available');
  }
  if (!isFoodPackageCode(catering.code)) {
    throw new AppError(400, 'INVALID_CATERING', 'Unknown food package code');
  }

  const limits = FOOD_PACKAGE_LIMITS[catering.code];
  const uniqueIds = new Set(selections.map((s) => s.menuItemId));
  if (uniqueIds.size !== selections.length) {
    throw new AppError(400, 'DUPLICATE_DISH', 'Each dish can only be selected once');
  }

  if (selections.length === 0) {
    return;
  }

  if (isCustomFoodPackage(catering.code)) {
    const items = await prisma.menuItem.findMany({
      where: { id: { in: [...uniqueIds] }, isActive: true },
      include: { category: { select: { slug: true } } },
    });
    if (items.length !== uniqueIds.size) {
      throw new AppError(400, 'INVALID_MENU_ITEM', 'One or more menu items are invalid');
    }

    const byId = new Map(items.map((item) => [item.id, item]));
    for (const sel of selections) {
      const item = byId.get(sel.menuItemId)!;
      const expectedCourse = courseForMenuCategorySlug(item.category.slug);
      if (!expectedCourse || sel.course !== expectedCourse) {
        throw new AppError(
          400,
          'INVALID_COURSE',
          `${item.name} cannot be selected as ${sel.course.replaceAll('_', ' ').toLowerCase()}`
        );
      }
    }
    return;
  }

  const items = await prisma.menuItem.findMany({
    where: { id: { in: [...uniqueIds] }, isActive: true },
    include: { category: { select: { slug: true } } },
  });
  if (items.length !== uniqueIds.size) {
    throw new AppError(400, 'INVALID_MENU_ITEM', 'One or more menu items are invalid');
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  const counts: Record<BookingFoodCourse, number> = {
    CANAPE: 0,
    STARTER: 0,
    PREMIUM_STARTER: 0,
    MAIN: 0,
    PREMIUM_MAIN: 0,
    DESSERT: 0,
  };
  let starterVeg = 0;
  let starterNonVeg = 0;
  let mainVeg = 0;
  let mainNonVeg = 0;

  for (const sel of selections) {
    const item = byId.get(sel.menuItemId)!;
    if (!courseAllowsCategorySlug(sel.course, item.category.slug)) {
      throw new AppError(
        400,
        'INVALID_COURSE',
        `${item.name} cannot be selected as ${sel.course.replaceAll('_', ' ').toLowerCase()}`
      );
    }
    counts[sel.course] += 1;

    if (sel.course === 'STARTER') {
      if (item.isVegetarian || item.isVegan) starterVeg += 1;
      else starterNonVeg += 1;
    }
    if (sel.course === 'MAIN') {
      if (item.isVegetarian || item.isVegan) mainVeg += 1;
      else mainNonVeg += 1;
    }
  }

  const courseChecks: Array<[BookingFoodCourse, number]> = [
    ['CANAPE', limits.canape],
    ['STARTER', limits.starter],
    ['PREMIUM_STARTER', limits.premiumStarter],
    ['MAIN', limits.main],
    ['PREMIUM_MAIN', limits.premiumMain],
    ['DESSERT', limits.dessert],
  ];

  for (const [course, max] of courseChecks) {
    if (counts[course] > max) {
      throw new AppError(
        400,
        'FOOD_LIMIT_EXCEEDED',
        `${courseLimitKey(course)} limit for ${catering.name} is ${max}`
      );
    }
  }

  if (limits.starterVegMin != null && limits.starterNonVegMin != null) {
    const maxStarterVeg = limits.starter - limits.starterNonVegMin;
    const maxStarterNonVeg = limits.starter - limits.starterVegMin;
    if (starterVeg > maxStarterVeg) {
      throw new AppError(
        400,
        'FOOD_RULE',
        `${catering.name} allows at most ${maxStarterVeg} vegetarian starter(s) (${limits.starterVegMin} veg + ${limits.starterNonVegMin} non-veg)`
      );
    }
    if (starterNonVeg > maxStarterNonVeg) {
      throw new AppError(
        400,
        'FOOD_RULE',
        `${catering.name} allows at most ${maxStarterNonVeg} non-vegetarian starter(s) (${limits.starterVegMin} veg + ${limits.starterNonVegMin} non-veg)`
      );
    }
    if (counts.STARTER > 0 && counts.STARTER === limits.starter) {
      if (starterVeg < limits.starterVegMin || starterNonVeg < limits.starterNonVegMin) {
        throw new AppError(
          400,
          'FOOD_RULE',
          `${catering.name} requires ${limits.starterVegMin} vegetarian and ${limits.starterNonVegMin} non-vegetarian starter(s)`
        );
      }
    }
  }

  if (limits.mainVegMin != null && limits.mainNonVegMin != null) {
    const maxMainVeg = limits.main - limits.mainNonVegMin;
    const maxMainNonVeg = limits.main - limits.mainVegMin;
    if (mainVeg > maxMainVeg) {
      throw new AppError(
        400,
        'FOOD_RULE',
        `${catering.name} allows at most ${maxMainVeg} vegetarian main(s) (${limits.mainVegMin} veg + ${limits.mainNonVegMin} non-veg)`
      );
    }
    if (mainNonVeg > maxMainNonVeg) {
      throw new AppError(
        400,
        'FOOD_RULE',
        `${catering.name} allows at most ${maxMainNonVeg} non-vegetarian main(s) (${limits.mainVegMin} veg + ${limits.mainNonVegMin} non-veg)`
      );
    }
    if (counts.MAIN > 0 && counts.MAIN === limits.main) {
      if (mainVeg < limits.mainVegMin || mainNonVeg < limits.mainNonVegMin) {
        throw new AppError(
          400,
          'FOOD_RULE',
          `${catering.name} requires ${limits.mainVegMin} vegetarian and ${limits.mainNonVegMin} non-vegetarian main(s)`
        );
      }
    }
  }
}

const bookingListSelect = {
  id: true,
  reference: true,
  status: true,
  eventType: true,
  eventDate: true,
  eventTimeSlot: true,
  guestCount: true,
  ethnicity: true,
  musicRequired: true,
  staffPreference: true,
  extraRooms: true,
  extraSecurity: true,
  totalAmountPence: true,
  depositAmountPence: true,
  createdAt: true,
  customer: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
    },
  },
  venuePackage: {
    select: { id: true, code: true, name: true },
  },
  cateringPackage: {
    select: { id: true, code: true, name: true },
  },
} satisfies Prisma.BookingSelect;

export async function createBooking(
  input: CreateBookingInput,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const eventDate = new Date(`${input.eventDate}T12:00:00.000Z`);
  if (Number.isNaN(eventDate.getTime())) {
    throw new AppError(400, 'INVALID_DATE', 'Invalid event date');
  }

  const venuePackage = await prisma.venuePackage.findFirst({
    where: { id: input.venuePackageId, isActive: true },
  });
  if (!venuePackage) {
    throw new AppError(400, 'INVALID_PACKAGE', 'Selected venue package is not available');
  }

  if (input.enquiryId) {
    const enquiry = await prisma.enquiry.findUnique({ where: { id: input.enquiryId } });
    if (!enquiry) {
      throw new AppError(400, 'INVALID_ENQUIRY', 'Linked enquiry not found');
    }
  }

  await validateFoodSelections(input.cateringPackageId, input.foodSelections);

  const totalAmountPence = poundsToPence(input.totalAmount);
  const depositAmountPence = poundsToPence(input.depositAmount);
  const provisionalExpiresAt =
    input.status === 'PROVISIONAL'
      ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      : null;
  const confirmedAt = input.status === 'CONFIRMED' ? new Date() : null;

  const booking = await prisma.$transaction(async (tx) => {
    await assertSlotAvailable(tx, eventDate, input.eventTimeSlot);
    const customerId = await resolveCustomerId(tx, input);
    const documentSeq = await allocateDocumentSequence(tx);
    const reference = formatBookingReference(documentSeq);

    const created = await tx.booking.create({
      data: {
        reference,
        documentSeq,
        status: input.status,
        customerId,
        enquiryId: input.enquiryId ?? null,
        venuePackageId: input.venuePackageId,
        cateringPackageId: input.cateringPackageId ?? null,
        eventType: input.eventType,
        eventDate,
        eventTimeSlot: input.eventTimeSlot,
        guestCount: input.guestCount,
        ethnicity: input.ethnicity,
        musicRequired: input.musicRequired,
        staffPreference: input.staffPreference,
        extraRooms: input.extraRooms,
        extraSecurity: input.extraSecurity,
        totalAmountPence,
        depositAmountPence,
        notesInternal: input.notesInternal?.trim() || null,
        createdByUserId: meta?.actorId ?? null,
        provisionalExpiresAt,
        confirmedAt,
        foodSelections: {
          create: input.foodSelections.map((sel) => ({
            menuItemId: sel.menuItemId,
            course: sel.course,
          })),
        },
      },
      select: bookingListSelect,
    });

    if (input.enquiryId) {
      await tx.enquiry.update({
        where: { id: input.enquiryId },
        data: {
          status: EnquiryStatus.CONVERTED,
          customerId,
        },
      });
    }

    if (input.status === 'CONFIRMED') {
      await ensureAutoInvoiceForConfirmedBooking(tx, created.id, meta);
    }

    return created;
  });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'BOOKING_CREATED',
    entityType: 'Booking',
    entityId: booking.id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      reference: booking.reference,
      status: booking.status,
      totalAmountPence,
      depositAmountPence,
    },
  });

  return {
    ...booking,
    balanceAmountPence: totalAmountPence,
  };
}

export async function listBookings(query: ListBookingsQuery = {}) {
  const where: Prisma.BookingWhereInput = {};

  if (query.status) {
    where.status = query.status;
  }

  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { reference: { contains: q } },
      { eventType: { contains: q } },
      { ethnicity: { contains: q } },
      { customer: { firstName: { contains: q } } },
      { customer: { lastName: { contains: q } } },
      { customer: { email: { contains: q } } },
      { customer: { phone: { contains: q } } },
    ];
  }

  const [items, total, statusCounts] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: bookingListSelect,
    }),
    prisma.booking.count({ where }),
    prisma.booking.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ]);

  const bookingIds = items.map((item) => item.id);
  const verifiedEventPayments =
    bookingIds.length === 0
      ? []
      : await prisma.payment.findMany({
          where: {
            bookingId: { in: bookingIds },
            status: PaymentStatus.VERIFIED,
            type: { in: [PaymentType.BALANCE, PaymentType.OTHER] },
          },
          select: { bookingId: true, type: true, status: true, amountPence: true },
        });

  const eventPaidByBookingId = new Map<string, number>();
  for (const payment of verifiedEventPayments) {
    eventPaidByBookingId.set(
      payment.bookingId,
      (eventPaidByBookingId.get(payment.bookingId) ?? 0) + payment.amountPence
    );
  }

  return {
    items: items.map((item) => ({
      ...item,
      balanceAmountPence: Math.max(
        0,
        item.totalAmountPence - (eventPaidByBookingId.get(item.id) ?? 0)
      ),
    })),
    total,
    counts: Object.fromEntries(
      statusCounts.map((row) => [row.status, row._count._all])
    ) as Partial<Record<BookingStatus, number>>,
  };
}

export async function getBookingById(id: string) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      customer: true,
      venuePackage: { select: { id: true, code: true, name: true, capacityMax: true } },
      cateringPackage: { select: { id: true, code: true, name: true, pricePence: true } },
      enquiry: { select: { id: true, reference: true, status: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      foodSelections: {
        include: {
          menuItem: {
            select: {
              id: true,
              name: true,
              isVegetarian: true,
              isVegan: true,
              category: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      },
      payments: {
        select: { type: true, status: true, amountPence: true },
      },
    },
  });

  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  }

  const { payments, ...bookingRest } = booking;

  return {
    ...bookingRest,
    balanceAmountPence: eventBalanceDuePence(booking.totalAmountPence, payments),
    foodLimits:
      booking.cateringPackage && isFoodPackageCode(booking.cateringPackage.code)
        ? FOOD_PACKAGE_LIMITS[booking.cateringPackage.code]
        : null,
  };
}

export async function updateBookingStatus(
  id: string,
  input: UpdateBookingStatusInput,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.booking.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  }

  if (input.status === BookingStatus.CONFIRMED) {
    await assertSlotAvailable(prisma, existing.eventDate, existing.eventTimeSlot, id);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.booking.update({
      where: { id },
      data: {
        status: input.status,
        ...(input.notesInternal !== undefined
          ? { notesInternal: input.notesInternal.trim() || null }
          : {}),
        ...(input.status === 'CONFIRMED' && !existing.confirmedAt
          ? { confirmedAt: new Date(), provisionalExpiresAt: null }
          : {}),
      },
      select: {
        id: true,
        reference: true,
        status: true,
        notesInternal: true,
        confirmedAt: true,
        updatedAt: true,
      },
    });

    if (input.status === BookingStatus.CONFIRMED) {
      await ensureAutoInvoiceForConfirmedBooking(tx, id, meta);
    }

    return row;
  });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'BOOKING_STATUS_UPDATED',
    entityType: 'Booking',
    entityId: id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      reference: updated.reference,
      from: existing.status,
      to: updated.status,
    },
  });

  return updated;
}

export async function deleteBooking(
  id: string,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.booking.findUnique({
    where: { id },
    select: { id: true, reference: true },
  });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  }

  await prisma.booking.delete({ where: { id } });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'BOOKING_DELETED',
    entityType: 'Booking',
    entityId: id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      reference: existing.reference,
    },
  });

  return { id: existing.id, reference: existing.reference };
}

export function getFoodPackageRules() {
  return Object.entries(FOOD_PACKAGE_LIMITS).map(([code, limits]) => ({
    code,
    limits,
  }));
}

export async function getDateAvailability(dateStr: string) {
  const bookings = await prisma.booking.findMany({
    where: {
      eventDate: dayDateRange(dateStr),
      status: {
        in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED, BookingStatus.PROVISIONAL],
      },
    },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      reference: true,
      status: true,
      eventTimeSlot: true,
      eventType: true,
      guestCount: true,
      customer: { select: { firstName: true, lastName: true } },
    },
  });

  const buildSlot = (slot: EventTimeSlot) => {
    const slotBookings = bookings.filter((b) => b.eventTimeSlot === slot);
    const confirmed =
      slotBookings.find(
        (b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.COMPLETED
      ) ?? null;
    const provisional = slotBookings.filter((b) => b.status === BookingStatus.PROVISIONAL);

    return {
      slot,
      isBooked: Boolean(confirmed),
      confirmedBooking: confirmed
        ? {
            id: confirmed.id,
            reference: confirmed.reference,
            status: confirmed.status,
            eventType: confirmed.eventType,
            guestCount: confirmed.guestCount,
            customerName: `${confirmed.customer.firstName} ${confirmed.customer.lastName}`.trim(),
          }
        : null,
      provisionalCount: provisional.length,
      provisionalBookings: provisional.map((b) => ({
        id: b.id,
        reference: b.reference,
        eventType: b.eventType,
        guestCount: b.guestCount,
        customerName: `${b.customer.firstName} ${b.customer.lastName}`.trim(),
      })),
    };
  };

  return {
    date: dateStr,
    slots: {
      MORNING: buildSlot(EventTimeSlot.MORNING),
      EVENING: buildSlot(EventTimeSlot.EVENING),
      NIGHT: buildSlot(EventTimeSlot.NIGHT),
    },
  };
}

export async function getCalendarBookings(startStr?: string, endStr?: string) {
  const now = new Date();
  const defaultStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const defaultEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59, 999));

  const start = startStr ? new Date(`${startStr}T00:00:00.000Z`) : defaultStart;
  const end = endStr ? new Date(`${endStr}T23:59:59.999Z`) : defaultEnd;

  const bookings = await prisma.booking.findMany({
    where: {
      eventDate: { gte: start, lte: end },
      status: {
        in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED, BookingStatus.PROVISIONAL],
      },
    },
    orderBy: [{ eventDate: 'asc' }, { eventTimeSlot: 'asc' }],
    select: {
      id: true,
      reference: true,
      status: true,
      eventType: true,
      eventDate: true,
      eventTimeSlot: true,
      guestCount: true,
      totalAmountPence: true,
      depositAmountPence: true,
      customer: {
        select: { id: true, firstName: true, lastName: true, phone: true },
      },
      venuePackage: {
        select: { id: true, code: true, name: true },
      },
    },
  });

  return {
    start: toDateKey(start),
    end: toDateKey(end),
    items: bookings.map((b) => ({
      ...b,
      dateKey: toDateKey(b.eventDate),
    })),
  };
}

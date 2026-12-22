import { EnquiryStatus, PackageSelectionType, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { createAuditLog } from '../../services/audit.service';
import {
  CreateEnquiryInput,
  ListEnquiriesQuery,
  UpdateEnquiryStatusInput,
} from './enquiry.validation';

async function generateEnquiryReference(tx: Prisma.TransactionClient): Promise<string> {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 8; attempt++) {
    const seq = Math.floor(1000 + Math.random() * 9000);
    const reference = `SV-${year}-${seq}`;
    const existing = await tx.enquiry.findUnique({ where: { reference } });
    if (!existing) return reference;
  }
  return `SV-${year}-${Date.now().toString().slice(-6)}`;
}

function resolvePackageSelection(
  type: CreateEnquiryInput['packageSelectionType']
): PackageSelectionType {
  return type;
}

/** Indicative hall windows for morning / evening / night slots (exact times confirmed offline). */
function timesForSlot(slot: CreateEnquiryInput['eventTimeSlot']): {
  eventStartTime: string;
  eventEndTime: string;
} {
  if (slot === 'MORNING') {
    return { eventStartTime: '10:00', eventEndTime: '16:00' };
  }
  if (slot === 'NIGHT') {
    return { eventStartTime: '20:00', eventEndTime: '00:00' };
  }
  return { eventStartTime: '16:00', eventEndTime: '20:00' };
}

export async function createEnquiry(
  input: CreateEnquiryInput,
  meta?: { ipAddress?: string; userAgent?: string }
) {
  const eventDate = new Date(`${input.eventDate}T12:00:00.000Z`);
  if (Number.isNaN(eventDate.getTime())) {
    throw new AppError(400, 'INVALID_DATE', 'Invalid event date');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (eventDate < today) {
    throw new AppError(400, 'INVALID_DATE', 'Event date must be today or in the future');
  }

  let venuePackageId = input.venuePackageId ?? null;
  let capacityWarningAck = input.capacityWarningAck ?? false;

  if (['SILVER', 'GOLD', 'PLATINUM', 'SMALL_HALL'].includes(input.packageSelectionType)) {
    const code = input.packageSelectionType;
    const pkg = await prisma.venuePackage.findFirst({
      where: { code, isActive: true },
    });
    if (!pkg) {
      throw new AppError(400, 'INVALID_PACKAGE', 'Selected venue package is not available');
    }
    venuePackageId = pkg.id;
    if (input.expectedGuests > pkg.capacityMax && !capacityWarningAck) {
      throw new AppError(
        400,
        'CAPACITY_WARNING_REQUIRED',
        `Expected guests exceed the ${pkg.name} capacity of ${pkg.capacityMax}. Acknowledge the warning to continue.`
      );
    }
  }

  if (input.cateringPackageId) {
    const catering = await prisma.cateringPackage.findFirst({
      where: { id: input.cateringPackageId, isActive: true },
    });
    if (!catering) {
      throw new AppError(400, 'INVALID_CATERING', 'Selected catering package is not available');
    }
  }

  const facilityIds = (input.facilityRequests ?? []).map((f) => f.facilityId);
  if (facilityIds.length > 0) {
    const count = await prisma.facilityService.count({
      where: { id: { in: facilityIds }, isActive: true },
    });
    if (count !== facilityIds.length) {
      throw new AppError(400, 'INVALID_FACILITY', 'One or more requested facilities are invalid');
    }
  }

  const categoryIds = input.preferredCategoryIds ?? [];
  if (categoryIds.length > 0) {
    const count = await prisma.menuCategory.count({
      where: { id: { in: categoryIds }, isActive: true },
    });
    if (count !== categoryIds.length) {
      throw new AppError(400, 'INVALID_MENU_CATEGORY', 'One or more menu categories are invalid');
    }
  }

  const menuItemIds = input.preferredMenuItemIds ?? [];
  if (menuItemIds.length > 0) {
    const count = await prisma.menuItem.count({
      where: { id: { in: menuItemIds }, isActive: true },
    });
    if (count !== menuItemIds.length) {
      throw new AppError(400, 'INVALID_MENU_ITEM', 'One or more menu items are invalid');
    }
  }

  const email = input.email.toLowerCase();

  // Enquiry is a complete information record only — customer master is created at booking time.
  const enquiry = await prisma.$transaction(async (tx) => {
    const reference = await generateEnquiryReference(tx);

    return tx.enquiry.create({
      data: {
        reference,
        status: 'NEW',
        eventType: input.eventType,
        eventDate,
        eventTimeSlot: input.eventTimeSlot,
        ...timesForSlot(input.eventTimeSlot),
        expectedGuests: input.expectedGuests,
        eventDurationHours: null,
        eventDescription: input.eventDescription ?? null,
        fullName: input.fullName.trim(),
        email,
        phone: input.phone,
        altPhone: input.altPhone ?? null,
        address: input.address ?? null,
        preferredContactMethod: input.preferredContactMethod,
        packageSelectionType: resolvePackageSelection(input.packageSelectionType),
        venuePackageId,
        capacityWarningAck,
        customPackageNotes: input.customPackageNotes ?? null,
        cateringPackageId: input.cateringPackageId ?? null,
        estimatedAdultGuests: input.estimatedAdultGuests ?? null,
        estimatedChildGuests: input.estimatedChildGuests ?? null,
        vegetarianRequirements: input.vegetarianRequirements ?? null,
        veganRequirements: input.veganRequirements ?? null,
        dietaryRequirements: input.dietaryRequirements ?? null,
        allergyNotes: input.allergyNotes ?? null,
        facilitiesNotes: input.facilitiesNotes ?? null,
        seatingArrangement: input.seatingArrangement ?? null,
        stageRequirements: input.stageRequirements ?? null,
        decorationsPreferences: input.decorationsPreferences ?? null,
        themeColourPreferences: input.themeColourPreferences ?? null,
        soundLightingNotes: input.soundLightingNotes ?? null,
        separateSeatingNotes: input.separateSeatingNotes ?? null,
        specialRequirements: input.specialRequirements ?? null,
        termsAccepted: input.termsAccepted,
        privacyAccepted: input.privacyAccepted,
        nonBookingAcknowledged: input.nonBookingAcknowledged,
        ipAddress: meta?.ipAddress ?? null,
        userAgent: meta?.userAgent ?? null,
        facilityRequests: input.facilityRequests?.length
          ? {
              create: input.facilityRequests.map((f) => ({
                facilityId: f.facilityId,
                quantity: f.quantity,
                notes: f.notes ?? null,
              })),
            }
          : undefined,
        menuCategories: categoryIds.length
          ? {
              create: categoryIds.map((categoryId) => ({ categoryId })),
            }
          : undefined,
        menuSelections: menuItemIds.length
          ? {
              create: menuItemIds.map((menuItemId) => ({ menuItemId })),
            }
          : undefined,
      },
      select: {
        id: true,
        reference: true,
        status: true,
        createdAt: true,
        eventDate: true,
        eventType: true,
        expectedGuests: true,
        fullName: true,
        email: true,
        phone: true,
      },
    });
  });

  await createAuditLog({
    action: 'ENQUIRY_SUBMITTED',
    entityType: 'Enquiry',
    entityId: enquiry.id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      reference: enquiry.reference,
      eventType: enquiry.eventType,
      // Never treat enquiry as booking / customer master
      createsBooking: false,
      createsCustomer: false,
    },
  });

  return {
    ...enquiry,
    message:
      'Thank you for your enquiry! Our team will review your event requirements and contact you to discuss availability, arrangements and pricing. Submitting an enquiry does not reserve your event date or confirm a booking. No payment is required at this stage.',
  };
}

export async function listEnquiries(query: ListEnquiriesQuery = {}) {
  const where: Prisma.EnquiryWhereInput = {};

  if (query.status) {
    where.status = query.status;
  }

  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { reference: { contains: q } },
      { eventType: { contains: q } },
      { fullName: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
    ];
  }

  const [items, total, statusCounts] = await Promise.all([
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        reference: true,
        status: true,
        eventType: true,
        eventDate: true,
        eventTimeSlot: true,
        expectedGuests: true,
        fullName: true,
        email: true,
        phone: true,
        packageSelectionType: true,
        preferredContactMethod: true,
        createdAt: true,
      },
    }),
    prisma.enquiry.count({ where }),
    prisma.enquiry.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ]);

  return {
    items,
    total,
    counts: Object.fromEntries(
      statusCounts.map((row) => [row.status, row._count._all])
    ) as Partial<Record<EnquiryStatus, number>>,
  };
}

export async function getEnquiryById(id: string) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      venuePackage: {
        select: { id: true, code: true, name: true, capacityMax: true },
      },
      cateringPackage: {
        select: { id: true, code: true, name: true },
      },
      facilityRequests: {
        include: {
          facility: { select: { id: true, code: true, name: true } },
        },
      },
    },
  });

  if (!enquiry) {
    throw new AppError(404, 'NOT_FOUND', 'Enquiry not found');
  }

  return enquiry;
}

export async function updateEnquiryStatus(
  id: string,
  input: UpdateEnquiryStatusInput,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Enquiry not found');
  }

  const updated = await prisma.enquiry.update({
    where: { id },
    data: {
      status: input.status,
    },
    select: {
      id: true,
      reference: true,
      status: true,
      updatedAt: true,
    },
  });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'ENQUIRY_STATUS_UPDATED',
    entityType: 'Enquiry',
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

export async function deleteEnquiry(
  id: string,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.enquiry.findUnique({
    where: { id },
    select: { id: true, reference: true },
  });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Enquiry not found');
  }

  await prisma.enquiry.delete({ where: { id } });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'ENQUIRY_DELETED',
    entityType: 'Enquiry',
    entityId: id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      reference: existing.reference,
    },
  });

  return { id: existing.id, reference: existing.reference };
}

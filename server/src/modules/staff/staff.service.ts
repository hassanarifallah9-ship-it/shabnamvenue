import { BookingStatus, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import {
  ConflictCheckInput,
  CreateRotaInput,
  CreateStaffInput,
  ListRotaQuery,
  ListStaffQuery,
  UpdateRotaInput,
  UpdateStaffInput,
} from './staff.validation';

const staffSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  defaultRole: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.VenueStaffSelect;

const rotaSelect = {
  id: true,
  dutyRole: true,
  createdAt: true,
  updatedAt: true,
  staff: { select: staffSelect },
  booking: {
    select: {
      id: true,
      reference: true,
      eventType: true,
      eventDate: true,
      eventTimeSlot: true,
      status: true,
    },
  },
} satisfies Prisma.StaffRotaAssignmentSelect;

export async function listStaff(query: ListStaffQuery = {}) {
  const where: Prisma.VenueStaffWhereInput = {};
  if (query.includeInactive !== 'true') {
    where.isActive = true;
  }
  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
    ];
  }

  const items = await prisma.venueStaff.findMany({
    where,
    orderBy: [{ name: 'asc' }],
    select: staffSelect,
  });

  return { items };
}

export async function createStaff(input: CreateStaffInput) {
  const email = input.email.toLowerCase();
  const existing = await prisma.venueStaff.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, 'EMAIL_IN_USE', 'A staff member with this email already exists');
  }

  return prisma.venueStaff.create({
    data: {
      name: input.name.trim(),
      email,
      phone: input.phone?.trim() || null,
      defaultRole: input.defaultRole,
    },
    select: staffSelect,
  });
}

export async function updateStaff(id: string, input: UpdateStaffInput) {
  const existing = await prisma.venueStaff.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Staff member not found');
  }

  if (input.email) {
    const email = input.email.toLowerCase();
    const clash = await prisma.venueStaff.findFirst({
      where: { email, NOT: { id } },
    });
    if (clash) {
      throw new AppError(409, 'EMAIL_IN_USE', 'A staff member with this email already exists');
    }
  }

  return prisma.venueStaff.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.email !== undefined ? { email: input.email.toLowerCase() } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() || null } : {}),
      ...(input.defaultRole !== undefined ? { defaultRole: input.defaultRole } : {}),
    },
    select: staffSelect,
  });
}

export async function deleteStaff(id: string) {
  const existing = await prisma.venueStaff.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Staff member not found');
  }

  await prisma.$transaction([
    prisma.staffRotaAssignment.deleteMany({ where: { staffId: id } }),
    prisma.venueStaff.delete({ where: { id } }),
  ]);

  return { id };
}

export async function listConfirmedBookingsForRota() {
  const items = await prisma.booking.findMany({
    where: {
      status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
    },
    orderBy: [{ eventDate: 'asc' }, { reference: 'asc' }],
    select: {
      id: true,
      reference: true,
      eventType: true,
      eventDate: true,
      eventTimeSlot: true,
      status: true,
      customer: {
        select: { firstName: true, lastName: true },
      },
    },
  });

  return { items };
}

export async function listRota(query: ListRotaQuery = {}) {
  const where: Prisma.StaffRotaAssignmentWhereInput = {
    staff: { isActive: true },
    booking: {
      status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
    },
  };

  if (query.bookingId) {
    where.bookingId = query.bookingId;
  }
  if (query.eventDate) {
    where.booking = {
      ...(where.booking as Prisma.BookingWhereInput),
      eventDate: new Date(`${query.eventDate}T12:00:00.000Z`),
    };
  }
  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { staff: { name: { contains: q } } },
      { staff: { email: { contains: q } } },
      { booking: { reference: { contains: q } } },
      { booking: { eventType: { contains: q } } },
    ];
  }

  const items = await prisma.staffRotaAssignment.findMany({
    where,
    orderBy: [{ booking: { eventDate: 'asc' } }, { staff: { name: 'asc' } }],
    select: rotaSelect,
  });

  return { items };
}

export async function checkRotaConflict(input: ConflictCheckInput) {
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    select: { id: true, reference: true, eventDate: true, eventTimeSlot: true, status: true },
  });
  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  }
  if (booking.status !== BookingStatus.CONFIRMED && booking.status !== BookingStatus.COMPLETED) {
    throw new AppError(400, 'INVALID_BOOKING', 'Only confirmed bookings can be rota-assigned');
  }

  const conflicts = await prisma.staffRotaAssignment.findMany({
    where: {
      staffId: input.staffId,
      bookingId: { not: input.bookingId },
      ...(input.excludeAssignmentId ? { id: { not: input.excludeAssignmentId } } : {}),
      booking: {
        eventDate: booking.eventDate,
        eventTimeSlot: booking.eventTimeSlot,
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
      },
    },
    select: {
      id: true,
      booking: {
        select: { reference: true, eventType: true, eventDate: true, eventTimeSlot: true },
      },
    },
  });

  return {
    conflict: conflicts.length > 0,
    conflicts: conflicts.map((c) => ({
      assignmentId: c.id,
      bookingReference: c.booking.reference,
      eventType: c.booking.eventType,
      eventDate: c.booking.eventDate,
      eventTimeSlot: c.booking.eventTimeSlot,
    })),
  };
}

export async function createRotaAssignment(input: CreateRotaInput) {
  const staff = await prisma.venueStaff.findFirst({
    where: { id: input.staffId, isActive: true },
  });
  if (!staff) {
    throw new AppError(404, 'NOT_FOUND', 'Staff member not found');
  }

  const booking = await prisma.booking.findUnique({ where: { id: input.bookingId } });
  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  }
  if (booking.status !== BookingStatus.CONFIRMED && booking.status !== BookingStatus.COMPLETED) {
    throw new AppError(400, 'INVALID_BOOKING', 'Only confirmed bookings can be rota-assigned');
  }

  const conflict = await checkRotaConflict({
    staffId: input.staffId,
    bookingId: input.bookingId,
  });
  if (conflict.conflict) {
    throw new AppError(
      409,
      'ROTA_CONFLICT',
      'This staff member is already assigned to another event at the same date and time slot'
    );
  }

  try {
    return await prisma.staffRotaAssignment.create({
      data: {
        staffId: input.staffId,
        bookingId: input.bookingId,
        dutyRole: input.dutyRole,
      },
      select: rotaSelect,
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new AppError(409, 'ALREADY_ASSIGNED', 'Staff is already assigned to this booking');
    }
    throw e;
  }
}

export async function updateRotaAssignment(id: string, input: UpdateRotaInput) {
  const existing = await prisma.staffRotaAssignment.findUnique({
    where: { id },
    select: { id: true, staffId: true, bookingId: true },
  });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Rota assignment not found');
  }

  const staffId = input.staffId ?? existing.staffId;
  const bookingId = input.bookingId ?? existing.bookingId;

  const conflict = await checkRotaConflict({
    staffId,
    bookingId,
    excludeAssignmentId: id,
  });
  if (conflict.conflict) {
    throw new AppError(
      409,
      'ROTA_CONFLICT',
      'This staff member is already assigned to another event at the same date and time slot'
    );
  }

  try {
    return await prisma.staffRotaAssignment.update({
      where: { id },
      data: {
        ...(input.staffId !== undefined ? { staffId: input.staffId } : {}),
        ...(input.bookingId !== undefined ? { bookingId: input.bookingId } : {}),
        ...(input.dutyRole !== undefined ? { dutyRole: input.dutyRole } : {}),
      },
      select: rotaSelect,
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      throw new AppError(409, 'ALREADY_ASSIGNED', 'Staff is already assigned to this booking');
    }
    throw e;
  }
}

export async function deleteRotaAssignment(id: string) {
  const existing = await prisma.staffRotaAssignment.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Rota assignment not found');
  }
  await prisma.staffRotaAssignment.delete({ where: { id } });
  return { id };
}
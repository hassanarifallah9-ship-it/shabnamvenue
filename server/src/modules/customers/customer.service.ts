import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { CreateCustomerInput, ListCustomersQuery, UpdateCustomerInput } from './customer.validation';

export async function listCustomers(query: ListCustomersQuery = {}) {
  const where: Prisma.CustomerWhereInput = {
    status: 'ACTIVE',
    bookings: { some: {} },
  };

  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { firstName: { contains: q } },
      { lastName: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
    ];
  }

  const items = await prisma.customer.findMany({
    where,
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    take: 100,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      city: true,
      postcode: true,
      createdAt: true,
      _count: {
        select: { bookings: true },
      },
    },
  });

  return { items };
}

export async function getCustomerById(id: string) {
  const customer = await prisma.customer.findFirst({
    where: { id, status: 'ACTIVE', bookings: { some: {} } },
    include: {
      bookings: {
        orderBy: { eventDate: 'desc' },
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
          venuePackage: { select: { id: true, name: true } },
          payments: {
            orderBy: [{ paidAt: 'desc' }, { createdAt: 'desc' }],
            select: {
              id: true,
              reference: true,
              amountPence: true,
              method: true,
              type: true,
              status: true,
              paidAt: true,
              referenceNote: true,
            },
          },
        },
      },
    },
  });

  if (!customer) {
    throw new AppError(404, 'NOT_FOUND', 'Customer not found');
  }

  return customer;
}

export async function updateCustomer(id: string, input: UpdateCustomerInput) {
  const existing = await prisma.customer.findFirst({
    where: { id, status: 'ACTIVE' },
    select: { id: true },
  });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Customer not found');
  }

  return prisma.customer.update({
    where: { id },
    data: {
      ...(input.notesInternal !== undefined
        ? { notesInternal: input.notesInternal.trim() || null }
        : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
      ...(input.altPhone !== undefined ? { altPhone: input.altPhone.trim() || null } : {}),
      ...(input.addressLine1 !== undefined
        ? { addressLine1: input.addressLine1.trim() || null }
        : {}),
      ...(input.city !== undefined ? { city: input.city.trim() || null } : {}),
      ...(input.postcode !== undefined ? { postcode: input.postcode.trim() || null } : {}),
    },
    select: {
      id: true,
      notesInternal: true,
      updatedAt: true,
    },
  });
}

export async function createCustomer(input: CreateCustomerInput) {
  const email = input.email.toLowerCase();
  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, 'EMAIL_EXISTS', 'A customer with this email already exists');
  }

  return prisma.customer.create({
    data: {
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email,
      phone: input.phone.trim(),
      altPhone: input.altPhone?.trim() || null,
      addressLine1: input.addressLine1?.trim() || null,
      addressLine2: input.addressLine2?.trim() || null,
      city: input.city?.trim() || null,
      county: input.county?.trim() || null,
      postcode: input.postcode?.trim() || null,
      notesInternal: input.notesInternal?.trim() || null,
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      city: true,
      postcode: true,
      createdAt: true,
    },
  });
}

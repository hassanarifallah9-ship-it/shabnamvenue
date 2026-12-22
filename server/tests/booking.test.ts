import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';

const app = createApp();

describe('Booking slot availability & double-booking protection', () => {
  const createdBookingIds: string[] = [];
  let testCustomerId: string | null = null;
  let venuePackageId = '';
  let authCookie: string[] = [];
  const testDate = '2027-09-21';

  beforeAll(async () => {
    await prisma.$connect();

    const email = process.env.SEED_OWNER_EMAIL ?? 'owner@shabnamvenue.local';
    const password = process.env.SEED_OWNER_PASSWORD ?? 'ChangeMe_Owner1!';

    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    expect(loginRes.status).toBe(200);
    authCookie = loginRes.headers['set-cookie'] as unknown as string[];

    const pkg = await prisma.venuePackage.findFirst({ where: { isActive: true } });
    expect(pkg).not.toBeNull();
    venuePackageId = pkg!.id;
  });

  afterAll(async () => {
    if (createdBookingIds.length > 0) {
      await prisma.booking.deleteMany({ where: { id: { in: createdBookingIds } } });
    }
    if (testCustomerId) {
      await prisma.customer.deleteMany({ where: { id: testCustomerId } });
    }
    await prisma.$disconnect();
  });

  it('locks a confirmed slot, shows it in availability & calendar, and blocks duplicate bookings', async () => {
    const customerEmail = `vitest.booking.${Date.now()}@example.com`;

    // 1. Create a CONFIRMED booking for MORNING
    const createMorning = await request(app)
      .post('/api/bookings')
      .set('Cookie', authCookie)
      .send({
        customer: {
          firstName: 'Test',
          lastName: 'Guest',
          email: customerEmail,
          phone: '+447400000001',
        },
        venuePackageId,
        eventType: 'Wedding',
        eventDate: testDate,
        eventTimeSlot: 'MORNING',
        guestCount: 80,
        ethnicity: 'Pakistani',
        musicRequired: true,
        staffPreference: 'MALE_AND_FEMALE',
        totalAmount: 1500,
        depositAmount: 500,
        status: 'CONFIRMED',
      });

    expect(createMorning.status).toBe(201);
    const morningId = createMorning.body.data.id as string;
    testCustomerId = createMorning.body.data.customer.id as string;
    createdBookingIds.push(morningId);

    // 2. Availability shows MORNING is booked and EVENING / NIGHT are free
    const availRes = await request(app)
      .get('/api/bookings/availability')
      .set('Cookie', authCookie)
      .query({ date: testDate });

    expect(availRes.status).toBe(200);
    expect(availRes.body.data.slots.MORNING.isBooked).toBe(true);
    expect(availRes.body.data.slots.MORNING.confirmedBooking.id).toBe(morningId);
    expect(availRes.body.data.slots.EVENING.isBooked).toBe(false);
    expect(availRes.body.data.slots.NIGHT.isBooked).toBe(false);

    // 3. Calendar endpoint includes the booking
    const calRes = await request(app)
      .get('/api/bookings/calendar')
      .set('Cookie', authCookie)
      .query({ start: '2027-09-01', end: '2027-09-30' });

    expect(calRes.status).toBe(200);
    const found = calRes.body.data.items.find((b: { id: string }) => b.id === morningId);
    expect(found).toBeDefined();
    expect(found.dateKey).toBe(testDate);
    expect(found.eventTimeSlot).toBe('MORNING');

    // 4. Attempting to create another booking on the same date + MORNING slot is blocked (409)
    const duplicateMorning = await request(app)
      .post('/api/bookings')
      .set('Cookie', authCookie)
      .send({
        customerId: testCustomerId,
        venuePackageId,
        eventType: 'Mehndi',
        eventDate: testDate,
        eventTimeSlot: 'MORNING',
        guestCount: 60,
        ethnicity: 'Pakistani',
        musicRequired: false,
        staffPreference: 'MALE_AND_FEMALE',
        totalAmount: 1200,
        depositAmount: 400,
        status: 'PROVISIONAL',
      });

    expect(duplicateMorning.status).toBe(409);
    expect(duplicateMorning.body.error.code).toBe('SLOT_ALREADY_BOOKED');

    // 5. Creating a booking on the same date + EVENING slot succeeds
    const createEvening = await request(app)
      .post('/api/bookings')
      .set('Cookie', authCookie)
      .send({
        customerId: testCustomerId,
        venuePackageId,
        eventType: 'Reception',
        eventDate: testDate,
        eventTimeSlot: 'EVENING',
        guestCount: 100,
        ethnicity: 'Pakistani',
        musicRequired: true,
        staffPreference: 'MALE_AND_FEMALE',
        totalAmount: 1800,
        depositAmount: 600,
        status: 'PROVISIONAL',
      });

    expect(createEvening.status).toBe(201);
    createdBookingIds.push(createEvening.body.data.id as string);
  });
});


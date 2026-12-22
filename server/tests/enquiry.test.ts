import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/database';

const app = createApp();

describe('Public catalog & enquiry API', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('lists venue packages without inventing prices', async () => {
    const res = await request(app).get('/api/catalog/packages');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(4);
    const silver = res.body.data.find((p: { code: string }) => p.code === 'SILVER');
    const gold = res.body.data.find((p: { code: string }) => p.code === 'GOLD');
    const smallHall = res.body.data.find((p: { code: string }) => p.code === 'SMALL_HALL');
    expect(silver.pricePence).toBe(126000);
    expect(gold.pricePence).toBe(126000);
    expect(smallHall).toBeTruthy();
    expect(smallHall.pricePence).toBeNull();
  });

  it('lists facilities without exposing prices', async () => {
    const res = await request(app).get('/api/catalog/facilities');
    expect(res.status).toBe(200);
    expect(res.body.data[0]).not.toHaveProperty('pricePence');
  });

  it('creates an enquiry with a unique reference and NEW status', async () => {
    const res = await request(app)
      .post('/api/enquiries')
      .send({
        eventType: 'Reception',
        eventDate: '2027-03-15',
        eventTimeSlot: 'EVENING',
        expectedGuests: 120,
        fullName: 'Vitest Guest',
        email: `vitest.guest.${Date.now()}@example.com`,
        phone: '+447411111111',
        preferredContactMethod: 'PHONE',
        packageSelectionType: 'GOLD',
        termsAccepted: true,
        privacyAccepted: true,
        nonBookingAcknowledged: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reference).toMatch(/^SV-\d{4}-\d+$/);
    expect(res.body.data.status).toBe('NEW');

    const saved = await prisma.enquiry.findUnique({
      where: { reference: res.body.data.reference },
    });
    expect(saved).not.toBeNull();
    expect(saved?.status).toBe('NEW');
  });
});

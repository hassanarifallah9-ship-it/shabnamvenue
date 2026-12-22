import { BookingStatus, EnquiryStatus, EventTimeSlot, PaymentStatus, PaymentType } from '@prisma/client';
import { prisma } from '../../config/database';

const EVENT_TYPES = [
  'Wedding',
  'Mehndi',
  'Reception',
  'Birthday',
  'Corporate Event',
  'Other',
] as const;

export async function getDashboardStats() {
  const [enquiries, bookings, payments, bookingCustomersCount] = await Promise.all([
    prisma.enquiry.findMany({
      select: { id: true, status: true, createdAt: true },
    }),
    prisma.booking.findMany({
      select: {
        id: true,
        reference: true,
        status: true,
        eventType: true,
        eventDate: true,
        eventTimeSlot: true,
        totalAmountPence: true,
        depositAmountPence: true,
        createdAt: true,
        venuePackage: { select: { name: true } },
      },
    }),
    prisma.payment.findMany({
      where: { status: PaymentStatus.VERIFIED },
      select: { amountPence: true, type: true, paidAt: true },
    }),
    prisma.customer.count({
      where: { status: 'ACTIVE', bookings: { some: {} } },
    }),
  ]);

  const totalEnquiries = enquiries.length;
  const newEnquiries = enquiries.filter((e) => e.status === EnquiryStatus.NEW).length;
  const convertedEnquiries = enquiries.filter(
    (e) => e.status === EnquiryStatus.CONVERTED
  ).length;

  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(
    (b) => b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.COMPLETED
  ).length;
  const provisionalBookings = bookings.filter(
    (b) => b.status === BookingStatus.PROVISIONAL
  ).length;

  const eventTotalPence = bookings
    .filter((b) => b.status !== BookingStatus.CANCELLED)
    .reduce((acc, b) => acc + b.totalAmountPence, 0);

  const eventPaidPence = payments
    .filter((p) => p.type === PaymentType.BALANCE || p.type === PaymentType.OTHER)
    .reduce((acc, p) => acc + p.amountPence, 0);

  const eventRemainingPence = Math.max(0, eventTotalPence - eventPaidPence);

  const depositPaidPence = payments
    .filter((p) => p.type === PaymentType.DEPOSIT)
    .reduce((acc, p) => acc + p.amountPence, 0);
  const depositReturnedPence = payments
    .filter((p) => p.type === PaymentType.DEPOSIT_RETURN)
    .reduce((acc, p) => acc + p.amountPence, 0);
  const depositDeductedPence = payments
    .filter((p) => p.type === PaymentType.DEPOSIT_DEDUCTION)
    .reduce((acc, p) => acc + p.amountPence, 0);
  const depositHeldPence = Math.max(
    0,
    depositPaidPence - depositReturnedPence - depositDeductedPence
  );

  // Last 6 months trend (bookings + verified event revenue)
  const now = new Date();
  const monthlyTrend: Array<{
    month: string;
    bookings: number;
    enquiries: number;
    revenueGbp: number;
  }> = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const year = d.getUTCFullYear();
    const monthIdx = d.getUTCMonth();
    const label = d.toLocaleDateString('en-GB', {
      month: 'short',
      year: '2-digit',
      timeZone: 'Europe/London',
    });

    const monthBookings = bookings.filter((b) => {
      const bd = new Date(b.createdAt);
      return bd.getUTCFullYear() === year && bd.getUTCMonth() === monthIdx;
    }).length;

    const monthEnquiries = enquiries.filter((e) => {
      const ed = new Date(e.createdAt);
      return ed.getUTCFullYear() === year && ed.getUTCMonth() === monthIdx;
    }).length;

    const monthRevenuePence = payments
      .filter((p) => {
        if (p.type !== PaymentType.BALANCE && p.type !== PaymentType.OTHER) return false;
        const pd = new Date(p.paidAt);
        return pd.getUTCFullYear() === year && pd.getUTCMonth() === monthIdx;
      })
      .reduce((acc, p) => acc + p.amountPence, 0);

    monthlyTrend.push({
      month: label,
      bookings: monthBookings,
      enquiries: monthEnquiries,
      revenueGbp: Math.round(monthRevenuePence / 100),
    });
  }

  // Event type breakdown for RadarChart
  const eventTypeBreakdown = EVENT_TYPES.map((type) => ({
    eventType: type === 'Corporate Event' ? 'Corporate' : type,
    count: bookings.filter((b) => b.eventType === type).length,
  }));

  // Top venue package
  const packageCounts = new Map<string, number>();
  for (const b of bookings) {
    const name = b.venuePackage.name;
    packageCounts.set(name, (packageCounts.get(name) ?? 0) + 1);
  }
  let topPackage: { name: string; count: number } | null = null;
  for (const [name, count] of packageCounts.entries()) {
    if (!topPackage || count > topPackage.count) {
      topPackage = { name, count };
    }
  }

  const morningSlots = bookings.filter(
    (b) => b.eventTimeSlot === EventTimeSlot.MORNING && b.status !== BookingStatus.CANCELLED
  ).length;
  const eveningSlots = bookings.filter(
    (b) => b.eventTimeSlot === EventTimeSlot.EVENING && b.status !== BookingStatus.CANCELLED
  ).length;
  const nightSlots = bookings.filter(
    (b) => b.eventTimeSlot === EventTimeSlot.NIGHT && b.status !== BookingStatus.CANCELLED
  ).length;

  return {
    kpis: {
      totalEnquiries,
      newEnquiries,
      convertedEnquiries,
      totalBookings,
      confirmedBookings,
      provisionalBookings,
      bookingCustomersCount,
      eventTotalPence,
      eventPaidPence,
      eventRemainingPence,
      depositHeldPence,
      depositReturnedPence,
      depositDeductedPence,
    },
    monthlyTrend,
    eventTypeBreakdown,
    topPackage,
    slotBreakdown: {
      morning: morningSlots,
      evening: eveningSlots,
      night: nightSlots,
    },
    rates: {
      enquiryConversionPct:
        totalEnquiries > 0 ? Math.round((convertedEnquiries / totalEnquiries) * 100) : 0,
      bookingConfirmationPct:
        totalBookings > 0 ? Math.round((confirmedBookings / totalBookings) * 100) : 0,
    },
  };
}


import PDFDocument from 'pdfkit';
import {
  InvoiceStatus,
  InvoiceType,
  PaymentMethod,
  PaymentStatus,
  PaymentType,
  Prisma,
} from '@prisma/client';
import {
  SHABNAM_PDF_BODY,
  SHABNAM_PDF_BROWN,
  SHABNAM_PDF_BROWN_DARK,
  SHABNAM_PDF_CONTENT_WIDTH,
  SHABNAM_PDF_MARGIN,
  SHABNAM_PDF_PAGE_HEIGHT,
  shabnamPdfDetailTable,
  shabnamPdfDrawStar,
  shabnamPdfFooter,
  shabnamPdfPaintPage,
} from '../../lib/shabnam-pdf-brand';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { createAuditLog } from '../../services/audit.service';
import { syncInvoicesForBooking } from '../invoices/invoice.service';
import {
  assignPaymentReference,
  assignReceiptNumberForPayment,
} from '../../services/document-numbers';
import { formatVenueDate } from '../../lib/venue-datetime';
import {
  CreatePaymentInput,
  ListPaymentsQuery,
  ReturnSecurityDepositInput,
  UpdatePaymentStatusInput,
} from './payment.validation';

function depositHeldPenceFromRows(
  payments: Array<{ type: PaymentType; status: PaymentStatus; amountPence: number }>
): number {
  const verified = payments.filter((p) => p.status === PaymentStatus.VERIFIED);
  const depositPaidPence = verified
    .filter((p) => p.type === PaymentType.DEPOSIT)
    .reduce((acc, p) => acc + p.amountPence, 0);
  const depositReturnedPence = verified
    .filter((p) => p.type === PaymentType.DEPOSIT_RETURN)
    .reduce((acc, p) => acc + p.amountPence, 0);
  const depositDeductedPence = verified
    .filter((p) => p.type === PaymentType.DEPOSIT_DEDUCTION)
    .reduce((acc, p) => acc + p.amountPence, 0);
  return Math.max(0, depositPaidPence - depositReturnedPence - depositDeductedPence);
}

function shouldIssueReceipt(type: PaymentType): boolean {
  return (
    type === PaymentType.DEPOSIT ||
    type === PaymentType.BALANCE ||
    type === PaymentType.OTHER
  );
}

const paymentSelect = {
  id: true,
  reference: true,
  receiptNumber: true,
  invoiceId: true,
  amountPence: true,
  method: true,
  type: true,
  status: true,
  referenceNote: true,
  paidAt: true,
  verifiedAt: true,
  notesInternal: true,
  createdAt: true,
  booking: {
    select: {
      id: true,
      reference: true,
      status: true,
      eventType: true,
      eventDate: true,
      totalAmountPence: true,
      depositAmountPence: true,
      customer: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
    },
  },
  verifiedBy: {
    select: { id: true, firstName: true, lastName: true },
  },
  invoice: {
    select: { id: true, invoiceNumber: true },
  },
} satisfies Prisma.PaymentSelect;

export async function listPayments(query: ListPaymentsQuery = {}) {
  const where: Prisma.PaymentWhereInput = {};

  if (query.status) {
    where.status = query.status;
  }

  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { reference: { contains: q } },
      { referenceNote: { contains: q } },
      { booking: { reference: { contains: q } } },
      { booking: { customer: { firstName: { contains: q } } } },
      { booking: { customer: { lastName: { contains: q } } } },
      { booking: { customer: { email: { contains: q } } } },
    ];
  }

  const [items, total, statusCounts, verifiedSum] = await Promise.all([
    prisma.payment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: paymentSelect,
    }),
    prisma.payment.count({ where }),
    prisma.payment.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.payment.aggregate({
      where: { status: PaymentStatus.VERIFIED },
      _sum: { amountPence: true },
    }),
  ]);

  return {
    items,
    total,
    counts: Object.fromEntries(
      statusCounts.map((row) => [row.status, row._count._all])
    ) as Partial<Record<PaymentStatus, number>>,
    verifiedTotalPence: verifiedSum._sum.amountPence ?? 0,
  };
}

export async function openPaymentLedger(
  input: { invoiceId: string },
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: input.invoiceId },
    select: {
      id: true,
      invoiceNumber: true,
      status: true,
      bookingId: true,
      booking: {
        select: {
          id: true,
          reference: true,
          paymentLedgerOpenedAt: true,
        },
      },
    },
  });

  if (!invoice) {
    throw new AppError(404, 'NOT_FOUND', 'Invoice not found');
  }
  if (invoice.status === InvoiceStatus.CANCELLED) {
    throw new AppError(400, 'INVOICE_CANCELLED', 'This invoice is cancelled');
  }

  if (!invoice.booking.paymentLedgerOpenedAt) {
    await prisma.booking.update({
      where: { id: invoice.bookingId },
      data: { paymentLedgerOpenedAt: new Date() },
    });
  }

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'PAYMENT_LEDGER_OPENED',
    entityType: 'Booking',
    entityId: invoice.bookingId,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      bookingReference: invoice.booking.reference,
    },
  });

  const ledgers = await listPaymentLedgers();
  const ledger = ledgers.items.find((item) => item.bookingId === invoice.bookingId);
  if (!ledger) {
    throw new AppError(500, 'LEDGER_NOT_FOUND', 'Could not load payment ledger');
  }

  return ledger;
}

/** Remove customer from the payments list; booking and invoices are kept. */
export async function closePaymentLedger(
  bookingId: string,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      reference: true,
      paymentLedgerOpenedAt: true,
      _count: { select: { payments: true } },
    },
  });
  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  }
  if (!booking.paymentLedgerOpenedAt && booking._count.payments === 0) {
    throw new AppError(400, 'LEDGER_NOT_OPEN', 'This customer is not on the payment ledger');
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.deleteMany({ where: { bookingId } });
    await tx.booking.update({
      where: { id: bookingId },
      data: { paymentLedgerOpenedAt: null },
    });
    await syncInvoicesForBooking(bookingId, tx);
  });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'PAYMENT_LEDGER_CLOSED',
    entityType: 'Booking',
    entityId: bookingId,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      bookingReference: booking.reference,
      paymentsRemoved: booking._count.payments,
    },
  });

  return { bookingId, reference: booking.reference };
}

export async function createPayment(
  input: CreatePaymentInput,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  if (
    input.type === PaymentType.DEPOSIT_RETURN ||
    input.type === PaymentType.DEPOSIT_DEDUCTION
  ) {
    throw new AppError(
      400,
      'USE_RETURN_ENDPOINT',
      'Use the Return Deposit action for refunds and deductions'
    );
  }

  const booking = await prisma.booking.findUnique({ where: { id: input.bookingId } });
  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Booking not found');
  }

  if (!booking.paymentLedgerOpenedAt) {
    await prisma.booking.update({
      where: { id: input.bookingId },
      data: { paymentLedgerOpenedAt: new Date() },
    });
  }

  const invoice = await prisma.invoice.findUnique({ where: { id: input.invoiceId } });
  if (!invoice || invoice.bookingId !== input.bookingId) {
    throw new AppError(400, 'INVALID_INVOICE', 'Invoice does not match this booking');
  }
  if (invoice.status === InvoiceStatus.CANCELLED) {
    throw new AppError(400, 'INVOICE_CANCELLED', 'This invoice is cancelled');
  }

  const paidAt = new Date(`${input.paidAt}T12:00:00.000Z`);
  if (Number.isNaN(paidAt.getTime())) {
    throw new AppError(400, 'INVALID_DATE', 'Invalid payment date');
  }

  const amountPence = Math.round(input.amount * 100);
  const status = input.verifyNow ? PaymentStatus.VERIFIED : PaymentStatus.PENDING;

  if (input.type === PaymentType.BALANCE || input.type === PaymentType.OTHER) {
    const eventRemaining = Math.max(0, invoice.amountPence - invoice.paidAmountPence);
    if (amountPence > eventRemaining) {
      throw new AppError(
        400,
        'OVERPAYMENT',
        `Amount exceeds remaining event balance (${eventRemaining / 100} GBP)`
      );
    }
  }

  const payment = await prisma.$transaction(async (tx) => {
    const reference = await assignPaymentReference(tx, input.bookingId);
    const receiptNumber =
      status === PaymentStatus.VERIFIED && shouldIssueReceipt(input.type)
        ? await assignReceiptNumberForPayment(tx, input.bookingId, reference)
        : null;

    const created = await tx.payment.create({
      data: {
        reference,
        receiptNumber,
        bookingId: input.bookingId,
        invoiceId: input.invoiceId,
        amountPence,
        method: input.method,
        type: input.type,
        status,
        referenceNote: input.referenceNote?.trim() || null,
        paidAt,
        verifiedByUserId: input.verifyNow ? (meta?.actorId ?? null) : null,
        verifiedAt: input.verifyNow ? new Date() : null,
        notesInternal: input.notesInternal?.trim() || null,
      },
      select: paymentSelect,
    });

    if (status === PaymentStatus.VERIFIED) {
      await syncInvoicesForBooking(input.bookingId, tx);
    }

    return created;
  });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'PAYMENT_RECORDED',
    entityType: 'Payment',
    entityId: payment.id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      reference: payment.reference,
      bookingId: input.bookingId,
      invoiceId: input.invoiceId,
      amountPence,
      method: input.method,
      status,
    },
  });

  return payment;
}

export async function updatePaymentStatus(
  id: string,
  input: UpdatePaymentStatusInput,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.payment.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Payment not found');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const receiptNumber =
      input.status === PaymentStatus.VERIFIED &&
      !existing.receiptNumber &&
      shouldIssueReceipt(existing.type)
        ? await assignReceiptNumberForPayment(tx, existing.bookingId, existing.reference)
        : undefined;

    const row = await tx.payment.update({
      where: { id },
      data: {
        status: input.status,
        ...(input.notesInternal !== undefined
          ? { notesInternal: input.notesInternal.trim() || null }
          : {}),
        ...(input.status === PaymentStatus.VERIFIED
          ? {
              verifiedByUserId: meta?.actorId ?? null,
              verifiedAt: new Date(),
              ...(receiptNumber ? { receiptNumber } : {}),
            }
          : { verifiedByUserId: null, verifiedAt: null, receiptNumber: null }),
      },
      select: paymentSelect,
    });

    await syncInvoicesForBooking(row.booking.id, tx);

    return row;
  });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'PAYMENT_STATUS_UPDATED',
    entityType: 'Payment',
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

export async function listPaymentLedgers(query: { q?: string } = {}) {
  const where: Prisma.BookingWhereInput = {};

  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { reference: { contains: q } },
      { eventType: { contains: q } },
      { customer: { firstName: { contains: q } } },
      { customer: { lastName: { contains: q } } },
      { customer: { email: { contains: q } } },
      { customer: { phone: { contains: q } } },
    ];
  }

  const bookings = await prisma.booking.findMany({
    where: {
      ...where,
      OR: [{ paymentLedgerOpenedAt: { not: null } }, { payments: { some: {} } }],
    },
    orderBy: [{ eventDate: 'desc' }, { createdAt: 'desc' }],
    select: {
      id: true,
      reference: true,
      status: true,
      eventType: true,
      eventDate: true,
      eventTimeSlot: true,
      totalAmountPence: true,
      depositAmountPence: true,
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
        select: { id: true, name: true },
      },
      payments: {
        orderBy: [{ paidAt: 'desc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          reference: true,
          receiptNumber: true,
          invoiceId: true,
          amountPence: true,
          method: true,
          type: true,
          status: true,
          referenceNote: true,
          paidAt: true,
          verifiedAt: true,
          notesInternal: true,
          createdAt: true,
          verifiedBy: {
            select: { id: true, firstName: true, lastName: true },
          },
          invoice: {
            select: { invoiceNumber: true },
          },
        },
      },
      invoices: {
        where: { isAutoGenerated: true, type: InvoiceType.FULL },
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { id: true, invoiceNumber: true },
      },
    },
  });

  const items = bookings.map((b) => {
    const verified = b.payments.filter((p) => p.status === PaymentStatus.VERIFIED);
    const eventPaidPence = verified
      .filter((p) => p.type === PaymentType.BALANCE || p.type === PaymentType.OTHER)
      .reduce((acc, p) => acc + p.amountPence, 0);
    const eventRemainingPence = Math.max(0, b.totalAmountPence - eventPaidPence);

    const depositPaidPence = verified
      .filter((p) => p.type === PaymentType.DEPOSIT)
      .reduce((acc, p) => acc + p.amountPence, 0);
    const depositReturnedPence = verified
      .filter((p) => p.type === PaymentType.DEPOSIT_RETURN)
      .reduce((acc, p) => acc + p.amountPence, 0);
    const depositDeductedPence = verified
      .filter((p) => p.type === PaymentType.DEPOSIT_DEDUCTION)
      .reduce((acc, p) => acc + p.amountPence, 0);
    const depositHeldPence = Math.max(
      0,
      depositPaidPence - depositReturnedPence - depositDeductedPence
    );

    const pendingCount = b.payments.filter((p) => p.status === PaymentStatus.PENDING).length;

    return {
      bookingId: b.id,
      bookingReference: b.reference,
      bookingStatus: b.status,
      eventType: b.eventType,
      eventDate: b.eventDate,
      eventTimeSlot: b.eventTimeSlot,
      venuePackageName: b.venuePackage.name,
      customer: b.customer,
      eventTotalPence: b.totalAmountPence,
      eventPaidPence,
      eventRemainingPence,
      depositRequiredPence: b.depositAmountPence,
      depositPaidPence,
      depositReturnedPence,
      depositDeductedPence,
      depositHeldPence,
      pendingCount,
      primaryInvoiceId: b.invoices[0]?.id ?? null,
      primaryInvoiceNumber: b.invoices[0]?.invoiceNumber ?? null,
      payments: b.payments,
    };
  });

  const totals = items.reduce(
    (acc, item) => {
      acc.totalEventPaidPence += item.eventPaidPence;
      acc.totalEventRemainingPence += item.eventRemainingPence;
      acc.totalDepositHeldPence += item.depositHeldPence;
      acc.totalDepositRequiredPence += item.depositRequiredPence;
      acc.totalDepositDeductedPence += item.depositDeductedPence;
      acc.totalPendingCount += item.pendingCount;
      return acc;
    },
    {
      totalEventPaidPence: 0,
      totalEventRemainingPence: 0,
      totalDepositHeldPence: 0,
      totalDepositRequiredPence: 0,
      totalDepositDeductedPence: 0,
      totalPendingCount: 0,
    }
  );

  const totalSecurityFeeAfterDamagePence = Math.max(
    0,
    totals.totalDepositRequiredPence - totals.totalDepositDeductedPence
  );

  return {
    items,
    total: items.length,
    totals: {
      ...totals,
      totalSecurityFeeAfterDamagePence,
    },
  };
}

export async function deletePayment(
  id: string,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const existing = await prisma.payment.findUnique({
    where: { id },
    select: {
      id: true,
      reference: true,
      bookingId: true,
      amountPence: true,
      invoiceId: true,
    },
  });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Payment not found');
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.delete({ where: { id } });
    await syncInvoicesForBooking(existing.bookingId, tx);
  });

  await createAuditLog({
    actorId: meta?.actorId,
    action: 'PAYMENT_DELETED',
    entityType: 'Payment',
    entityId: id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
    metadata: {
      reference: existing.reference,
      bookingId: existing.bookingId,
      amountPence: existing.amountPence,
    },
  });

  return { id: existing.id, reference: existing.reference };
}

export async function returnSecurityDeposit(
  input: ReturnSecurityDepositInput,
  meta?: { actorId?: string; ipAddress?: string; userAgent?: string }
) {
  const invoice = await prisma.invoice.findUnique({ where: { id: input.invoiceId } });
  if (!invoice || invoice.bookingId !== input.bookingId) {
    throw new AppError(400, 'INVALID_INVOICE', 'Invoice does not match this booking');
  }

  const paidAt = new Date(`${input.paidAt}T12:00:00.000Z`);
  if (Number.isNaN(paidAt.getTime())) {
    throw new AppError(400, 'INVALID_DATE', 'Invalid payment date');
  }

  const deductionPence = Math.round(input.deductionAmount * 100);
  const bookingPayments = await prisma.payment.findMany({
    where: { bookingId: input.bookingId },
    select: { type: true, status: true, amountPence: true },
  });
  const heldPence = depositHeldPenceFromRows(bookingPayments);
  if (heldPence <= 0) {
    throw new AppError(400, 'NO_DEPOSIT_HELD', 'No security deposit is currently held');
  }
  if (deductionPence > heldPence) {
    throw new AppError(400, 'DEDUCTION_TOO_HIGH', 'Deduction cannot exceed deposit held');
  }

  const returnPence = heldPence - deductionPence;
  const status = input.verifyNow ? PaymentStatus.VERIFIED : PaymentStatus.PENDING;
  const deductionReason = input.deductionReason?.trim() || null;

  const created = await prisma.$transaction(async (tx) => {
    const rows = [];

    if (deductionPence > 0) {
      const ref = await assignPaymentReference(tx, input.bookingId);
      rows.push(
        await tx.payment.create({
          data: {
            reference: ref,
            bookingId: input.bookingId,
            invoiceId: input.invoiceId,
            amountPence: deductionPence,
            method: input.method,
            type: PaymentType.DEPOSIT_DEDUCTION,
            status,
            referenceNote: input.referenceNote?.trim() || null,
            notesInternal: deductionReason,
            paidAt,
            verifiedByUserId: input.verifyNow ? (meta?.actorId ?? null) : null,
            verifiedAt: input.verifyNow ? new Date() : null,
          },
          select: paymentSelect,
        })
      );
    }

    if (returnPence > 0) {
      const ref = await assignPaymentReference(tx, input.bookingId);
      rows.push(
        await tx.payment.create({
          data: {
            reference: ref,
            bookingId: input.bookingId,
            invoiceId: input.invoiceId,
            amountPence: returnPence,
            method: input.method,
            type: PaymentType.DEPOSIT_RETURN,
            status,
            referenceNote: input.referenceNote?.trim() || null,
            paidAt,
            verifiedByUserId: input.verifyNow ? (meta?.actorId ?? null) : null,
            verifiedAt: input.verifyNow ? new Date() : null,
          },
          select: paymentSelect,
        })
      );
    }

    return rows;
  });

  for (const row of created) {
    await createAuditLog({
      actorId: meta?.actorId,
      action: 'PAYMENT_RECORDED',
      entityType: 'Payment',
      entityId: row.id,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      metadata: {
        reference: row.reference,
        bookingId: input.bookingId,
        type: row.type,
        amountPence: row.amountPence,
      },
    });
  }

  return created;
}

function formatGbpPdf(pence: number): string {
  return `£${(pence / 100).toFixed(2)}`;
}

function formatReceiptDate(d: Date): string {
  return formatVenueDate(d);
}

function receiptPaymentTypeLabel(type: PaymentType): string {
  switch (type) {
    case PaymentType.DEPOSIT:
      return 'Security Deposit';
    case PaymentType.BALANCE:
      return 'Event Payment';
    case PaymentType.DEPOSIT_RETURN:
      return 'Deposit Returned';
    case PaymentType.DEPOSIT_DEDUCTION:
      return 'Security Deduction';
    default:
      return 'Other';
  }
}

function receiptPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case PaymentMethod.BACS:
      return 'BACS transfer';
    case PaymentMethod.CASH:
      return 'Cash at venue';
    case PaymentMethod.CARD_AT_VENUE:
      return 'Card at venue';
  }
}

function receiptPdfStatusLabel(type: PaymentType, status: PaymentStatus): string {
  if (status === PaymentStatus.PENDING) return 'Pending';
  if (status === PaymentStatus.REJECTED) return 'Rejected';
  if (type === PaymentType.DEPOSIT_RETURN) return 'Refund';
  if (type === PaymentType.DEPOSIT_DEDUCTION) return 'Deducted';
  return 'Paid';
}

export async function generatePaymentReceiptPdf(id: string): Promise<{
  filename: string;
  buffer: Buffer;
}> {
  const payment = await prisma.payment.findUnique({
    where: { id },
    select: {
      id: true,
      reference: true,
      receiptNumber: true,
      amountPence: true,
      method: true,
      type: true,
      status: true,
      paidAt: true,
      booking: {
        select: {
          reference: true,
          totalAmountPence: true,
          customer: { select: { firstName: true, lastName: true } },
          payments: {
            where: { status: PaymentStatus.VERIFIED },
            select: { amountPence: true, type: true },
          },
        },
      },
      invoice: { select: { invoiceNumber: true, amountPence: true, paidAmountPence: true } },
    },
  });

  if (!payment) {
    throw new AppError(404, 'NOT_FOUND', 'Payment not found');
  }
  if (payment.status !== PaymentStatus.VERIFIED) {
    throw new AppError(400, 'NOT_VERIFIED', 'Receipts are only available for verified payments');
  }
  if (!payment.receiptNumber) {
    throw new AppError(400, 'NO_RECEIPT', 'This payment does not have a receipt number');
  }

  const eventPaidPence = payment.booking.payments
    .filter((p) => p.type === PaymentType.BALANCE || p.type === PaymentType.OTHER)
    .reduce((acc, p) => acc + p.amountPence, 0);
  const eventRemainingPence = Math.max(0, payment.booking.totalAmountPence - eventPaidPence);

  const doc = new PDFDocument({ size: 'A4', margin: 0 });
  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));
  const bufferPromise = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  shabnamPdfPaintPage(doc);
  shabnamPdfDrawStar(doc, SHABNAM_PDF_MARGIN + SHABNAM_PDF_CONTENT_WIDTH * 0.52, 42, 5);
  shabnamPdfDrawStar(doc, SHABNAM_PDF_MARGIN + SHABNAM_PDF_CONTENT_WIDTH * 0.64, 78, 4);

  const headerY = 56;
  doc
    .fillColor(SHABNAM_PDF_BROWN_DARK)
    .font('Times-Bold')
    .fontSize(26)
    .text('Shabnam Venue', SHABNAM_PDF_MARGIN, headerY, { width: 280 });
  doc
    .fillColor(SHABNAM_PDF_BROWN)
    .font('Times-Roman')
    .fontSize(10)
    .text('payment receipt', SHABNAM_PDF_MARGIN, headerY + 30, { width: 280 });

  const metaX = SHABNAM_PDF_MARGIN + SHABNAM_PDF_CONTENT_WIDTH - 200;
  doc
    .fillColor(SHABNAM_PDF_BROWN_DARK)
    .font('Helvetica-Bold')
    .fontSize(11)
    .text(`RCP #${payment.receiptNumber}`, metaX, headerY, { width: 200, align: 'right' });
  doc
    .fillColor(SHABNAM_PDF_BODY)
    .font('Helvetica')
    .fontSize(9)
    .text(`Date: ${formatReceiptDate(payment.paidAt)}`, metaX, headerY + 16, {
      width: 200,
      align: 'right',
    });

  let y = headerY + 72;
  doc.fillColor(SHABNAM_PDF_BROWN_DARK).font('Times-Bold').fontSize(17).text('Received from:', SHABNAM_PDF_MARGIN, y);
  y += 22;
  doc
    .fillColor(SHABNAM_PDF_BODY)
    .font('Helvetica')
    .fontSize(9)
    .text(
      `${payment.booking.customer.firstName} ${payment.booking.customer.lastName}`,
      SHABNAM_PDF_MARGIN,
      y,
      { width: 320 }
    );
  y += 22;

  const amountDisplay =
    payment.type === PaymentType.DEPOSIT_RETURN || payment.type === PaymentType.DEPOSIT_DEDUCTION
      ? `−${formatGbpPdf(payment.amountPence)}`
      : formatGbpPdf(payment.amountPence);

  y = shabnamPdfDetailTable(doc, y, [
    { item: 'Payment ref', description: payment.reference },
    { item: 'Booking', description: payment.booking.reference },
    {
      item: 'Invoice',
      description: payment.invoice?.invoiceNumber ?? '—',
    },
    { item: 'Type', description: receiptPaymentTypeLabel(payment.type) },
    { item: 'Method', description: receiptPaymentMethodLabel(payment.method) },
    { item: 'Date', description: formatReceiptDate(payment.paidAt) },
    {
      item: 'Status',
      description: receiptPdfStatusLabel(payment.type, payment.status),
    },
    { item: 'Amount', description: 'Amount received', total: amountDisplay },
  ]);
  y += 8;

  if (
    payment.invoice &&
    (payment.type === PaymentType.BALANCE || payment.type === PaymentType.OTHER)
  ) {
    doc
      .fillColor(SHABNAM_PDF_BODY)
      .font('Helvetica')
      .fontSize(8.5)
      .text(
        `Event balance remaining after this payment: ${formatGbpPdf(eventRemainingPence)}`,
        SHABNAM_PDF_MARGIN,
        y,
        { width: SHABNAM_PDF_CONTENT_WIDTH }
      );
    y += 20;
  }

  doc
    .fillColor(SHABNAM_PDF_BROWN)
    .font('Times-Italic')
    .fontSize(10)
    .text('Thank you for your payment.', SHABNAM_PDF_MARGIN, y, { width: SHABNAM_PDF_CONTENT_WIDTH });
  y += 28;

  const footerBlockY = Math.min(y, SHABNAM_PDF_PAGE_HEIGHT - 108);
  shabnamPdfFooter(doc, footerBlockY);

  doc.end();
  const buffer = await bufferPromise;
  return { filename: `${payment.receiptNumber}.pdf`, buffer };
}


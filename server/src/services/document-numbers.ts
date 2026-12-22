import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

/** First booking / invoice family number for new references. */
export const DOCUMENT_SEQUENCE_START = 2626;

const COUNTER_ID = 'booking';

type DbClient = Prisma.TransactionClient | typeof prisma;

export function formatBookingReference(seq: number): string {
  return `BK-${seq}`;
}

export function formatInvoiceNumber(seq: number): string {
  return `INV-${seq}`;
}

export function formatPaymentReference(seq: number, line: number): string {
  return `PAY-${seq}-${String(line).padStart(2, '0')}`;
}

export function formatReceiptNumber(seq: number, line: number): string {
  return `RCP-${seq}-${String(line).padStart(2, '0')}`;
}

/** Strip the year segment from BK-2026-2628 / INV-2026-2628 / PAY-2026-2628-01. */
export function shortenDocumentRef(ref: string): string {
  const withLine = ref.match(/^(BK|INV|PAY|RCP)-(\d{4})-(\d+)-(\d{2})$/);
  if (withLine) return `${withLine[1]}-${withLine[3]}-${withLine[4]}`;
  const simple = ref.match(/^(BK|INV|PAY|RCP)-(\d{4})-(\d+)$/);
  if (simple) return `${simple[1]}-${simple[3]}`;
  return ref;
}

export function parseFamilyFromReference(ref: string): { seq: number } | null {
  const short = shortenDocumentRef(ref);
  const withLine = short.match(/^(?:BK|INV|PAY|RCP)-(\d+)(?:-(\d{2}))?$/);
  if (!withLine) return null;
  return { seq: Number(withLine[1]) };
}

export function parsePaymentLine(reference: string): number | null {
  const short = shortenDocumentRef(reference);
  const match = short.match(/^PAY-\d+-(\d{2})$/);
  if (!match) return null;
  return Number.parseInt(match[1]!, 10);
}

async function allocateDocumentSequenceRaw(db: DbClient): Promise<number> {
  const updated = await db.$executeRaw`
    UPDATE document_sequence_counters
    SET next_value = next_value + 1
    WHERE id = ${COUNTER_ID}
  `;

  if (updated === 0) {
    await db.$executeRaw`
      INSERT INTO document_sequence_counters (id, next_value)
      VALUES (${COUNTER_ID}, ${DOCUMENT_SEQUENCE_START + 1})
    `;
  }

  const rows = await db.$queryRaw<{ next_value: number }[]>`
    SELECT next_value FROM document_sequence_counters WHERE id = ${COUNTER_ID}
  `;
  const nextValue = rows[0]?.next_value;
  if (nextValue == null || Number.isNaN(Number(nextValue))) {
    throw new Error('Document sequence counter is not initialised');
  }
  return Number(nextValue) - 1;
}

export async function allocateDocumentSequence(tx: DbClient): Promise<number> {
  const delegate = (tx as typeof prisma).documentSequenceCounter;
  if (delegate?.findUnique) {
    let counter = await delegate.findUnique({ where: { id: COUNTER_ID } });
    if (!counter) {
      try {
        counter = await delegate.create({
          data: { id: COUNTER_ID, nextValue: DOCUMENT_SEQUENCE_START },
        });
      } catch {
        return allocateDocumentSequenceRaw(tx);
      }
    }
    const seq = counter.nextValue;
    await delegate.update({
      where: { id: COUNTER_ID },
      data: { nextValue: seq + 1 },
    });
    return seq;
  }

  return allocateDocumentSequenceRaw(tx);
}

export async function getBookingFamily(
  tx: Prisma.TransactionClient,
  bookingId: string
): Promise<{ seq: number }> {
  const booking = await tx.booking.findUnique({
    where: { id: bookingId },
    select: { documentSeq: true, reference: true },
  });
  if (!booking) {
    throw new Error('Booking not found');
  }

  if (booking.documentSeq != null) {
    return { seq: booking.documentSeq };
  }

  const parsed = parseFamilyFromReference(booking.reference);
  if (parsed) return parsed;

  return { seq: DOCUMENT_SEQUENCE_START };
}

export async function nextPaymentLine(
  tx: Prisma.TransactionClient,
  bookingId: string
): Promise<number> {
  const count = await tx.payment.count({ where: { bookingId } });
  return count + 1;
}

export async function assignPaymentReference(
  tx: Prisma.TransactionClient,
  bookingId: string
): Promise<string> {
  const { seq } = await getBookingFamily(tx, bookingId);
  const line = await nextPaymentLine(tx, bookingId);
  return formatPaymentReference(seq, line);
}

export async function assignReceiptNumberForPayment(
  tx: Prisma.TransactionClient,
  bookingId: string,
  paymentReference: string
): Promise<string> {
  const { seq } = await getBookingFamily(tx, bookingId);
  const line = parsePaymentLine(paymentReference);
  if (line != null) {
    return formatReceiptNumber(seq, line);
  }
  const fallbackLine = await nextPaymentLine(tx, bookingId);
  return formatReceiptNumber(seq, fallbackLine);
}

export async function invoiceNumberForBooking(
  tx: Prisma.TransactionClient,
  bookingId: string
): Promise<string> {
  const { seq } = await getBookingFamily(tx, bookingId);
  return formatInvoiceNumber(seq);
}
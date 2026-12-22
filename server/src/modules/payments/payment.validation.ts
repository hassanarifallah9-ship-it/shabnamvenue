import { z } from 'zod';

export const createPaymentSchema = z.object({
  bookingId: z.string().min(1),
  invoiceId: z.string().min(1),
  amount: z.coerce.number().positive().max(1_000_000),
  method: z.enum(['BACS', 'CASH', 'CARD_AT_VENUE']),
  type: z
    .enum(['DEPOSIT', 'BALANCE', 'DEPOSIT_RETURN', 'DEPOSIT_DEDUCTION', 'OTHER'])
    .default('BALANCE'),
  referenceNote: z.string().max(255).optional(),
  paidAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  notesInternal: z.string().max(5000).optional(),
  verifyNow: z.boolean().default(false),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;

export const openPaymentLedgerSchema = z.object({
  invoiceId: z.string().min(1),
});

export type OpenPaymentLedgerInput = z.infer<typeof openPaymentLedgerSchema>;

export const returnSecurityDepositSchema = z.object({
  bookingId: z.string().min(1),
  invoiceId: z.string().min(1),
  deductionAmount: z.coerce.number().min(0).max(1_000_000).default(0),
  deductionReason: z.string().max(2000).optional(),
  method: z.enum(['BACS', 'CASH', 'CARD_AT_VENUE']),
  paidAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  referenceNote: z.string().max(255).optional(),
  verifyNow: z.boolean().default(true),
});

export type ReturnSecurityDepositInput = z.infer<typeof returnSecurityDepositSchema>;

export const listPaymentsQuerySchema = z.object({
  status: z.enum(['PENDING', 'VERIFIED', 'REJECTED']).optional(),
  q: z.string().max(200).optional(),
});

export type ListPaymentsQuery = z.infer<typeof listPaymentsQuerySchema>;

export const updatePaymentStatusSchema = z.object({
  status: z.enum(['PENDING', 'VERIFIED', 'REJECTED']),
  notesInternal: z.string().max(5000).optional(),
});

export type UpdatePaymentStatusInput = z.infer<typeof updatePaymentStatusSchema>;
import { z } from 'zod';

export const createInvoiceSchema = z.object({
  bookingId: z.string().min(1),
  type: z.enum(['DEPOSIT', 'BALANCE', 'FULL']).default('DEPOSIT'),
  amount: z.coerce.number().positive().max(1_000_000).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format').optional(),
  notes: z.string().max(2000).optional(),
  status: z.enum(['DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID']).default('ISSUED'),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;

export const listInvoicesQuerySchema = z.object({
  status: z.enum(['DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'CANCELLED']).optional(),
  due: z.enum(['unpaid', 'all']).optional(),
  payable: z.enum(['true']).optional(),
  q: z.string().max(200).optional(),
});

export type ListInvoicesQuery = z.infer<typeof listInvoicesQuerySchema>;

export const updateInvoiceStatusSchema = z.object({
  status: z.enum(['DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'CANCELLED']),
  notes: z.string().max(2000).optional(),
});

export type UpdateInvoiceStatusInput = z.infer<typeof updateInvoiceStatusSchema>;


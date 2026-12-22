import { z } from 'zod';

export const listCustomersQuerySchema = z.object({
  q: z.string().max(200).optional(),
});

export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;

export const createCustomerSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().max(255),
  phone: z.string().min(7).max(30),
  altPhone: z.string().max(30).optional(),
  addressLine1: z.string().max(255).optional(),
  addressLine2: z.string().max(255).optional(),
  city: z.string().max(100).optional(),
  county: z.string().max(100).optional(),
  postcode: z.string().max(20).optional(),
  notesInternal: z.string().max(5000).optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

export const updateCustomerSchema = z.object({
  notesInternal: z.string().max(5000).optional(),
  phone: z.string().min(7).max(30).optional(),
  altPhone: z.string().max(30).optional(),
  addressLine1: z.string().max(255).optional(),
  city: z.string().max(100).optional(),
  postcode: z.string().max(20).optional(),
});

export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;

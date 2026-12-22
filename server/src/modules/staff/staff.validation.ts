import { z } from 'zod';

export const venueStaffRoleSchema = z.enum([
  'WAITER',
  'CHEF',
  'KITCHEN_STAFF',
  'SECURITY',
  'EVENT_MANAGER',
]);

export const listStaffQuerySchema = z.object({
  q: z.string().max(200).optional(),
  includeInactive: z.enum(['true', 'false']).optional(),
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(30).optional(),
  defaultRole: venueStaffRoleSchema,
});

export const updateStaffSchema = createStaffSchema.partial();

export const listRotaQuerySchema = z.object({
  bookingId: z.string().cuid().optional(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  q: z.string().max(200).optional(),
});

export const createRotaSchema = z.object({
  staffId: z.string().cuid(),
  bookingId: z.string().cuid(),
  dutyRole: venueStaffRoleSchema,
});

export const updateRotaSchema = z.object({
  staffId: z.string().cuid().optional(),
  bookingId: z.string().cuid().optional(),
  dutyRole: venueStaffRoleSchema.optional(),
});

export const conflictCheckSchema = z.object({
  staffId: z.string().cuid(),
  bookingId: z.string().cuid(),
  excludeAssignmentId: z.string().cuid().optional(),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type ListStaffQuery = z.infer<typeof listStaffQuerySchema>;
export type ListRotaQuery = z.infer<typeof listRotaQuerySchema>;
export type CreateRotaInput = z.infer<typeof createRotaSchema>;
export type UpdateRotaInput = z.infer<typeof updateRotaSchema>;
export type ConflictCheckInput = z.infer<typeof conflictCheckSchema>;
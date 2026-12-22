import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as bookingController from './booking.controller';
import {
  availabilityQuerySchema,
  calendarQuerySchema,
  createBookingSchema,
  listBookingsQuerySchema,
  updateBookingStatusSchema,
} from './booking.validation';

const router = Router();

router.use(authenticate);

router.get(
  '/food-rules',
  authorize('bookings:view'),
  bookingController.getFoodRules
);

router.get(
  '/availability',
  authorize('bookings:view', 'calendar:view'),
  validate({ query: availabilityQuerySchema }),
  bookingController.getAvailability
);

router.get(
  '/calendar',
  authorize('calendar:view', 'bookings:view'),
  validate({ query: calendarQuerySchema }),
  bookingController.getCalendar
);

router.get(
  '/',
  authorize('bookings:view'),
  validate({ query: listBookingsQuerySchema }),
  bookingController.listBookings
);

router.post(
  '/',
  authorize('bookings:manage'),
  validate({ body: createBookingSchema }),
  bookingController.createBooking
);

router.get(
  '/:id',
  authorize('bookings:view'),
  bookingController.getBooking
);

router.patch(
  '/:id/status',
  authorize('bookings:manage'),
  validate({ body: updateBookingStatusSchema }),
  bookingController.updateBookingStatus
);

router.delete(
  '/:id',
  authorize('bookings:manage'),
  bookingController.deleteBooking
);

export default router;

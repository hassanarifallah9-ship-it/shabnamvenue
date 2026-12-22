import { NextFunction, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/auth';
import * as bookingService from './booking.service';
import {
  AvailabilityQuery,
  CalendarQuery,
  CreateBookingInput,
  ListBookingsQuery,
  UpdateBookingStatusInput,
} from './booking.validation';

export async function createBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.createBooking(req.body as CreateBookingInput, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 201, 'Booking created');
  } catch (error) {
    next(error);
  }
}

export async function listBookings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.listBookings(req.query as unknown as ListBookingsQuery);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.getBookingById(req.params.id!);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function updateBookingStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await bookingService.updateBookingStatus(
      req.params.id!,
      req.body as UpdateBookingStatusInput,
      {
        actorId: req.user?.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? undefined,
      }
    );
    sendSuccess(res, data, 200, 'Booking status updated');
  } catch (error) {
    next(error);
  }
}

export async function deleteBooking(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await bookingService.deleteBooking(req.params.id!, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 200, 'Booking deleted');
  } catch (error) {
    next(error);
  }
}

export async function getFoodRules(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    sendSuccess(res, { packages: bookingService.getFoodPackageRules() });
  } catch (error) {
    next(error);
  }
}

export async function getAvailability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query = req.query as unknown as AvailabilityQuery;
    const data = await bookingService.getDateAvailability(query.date);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getCalendar(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const query = req.query as unknown as CalendarQuery;
    const data = await bookingService.getCalendarBookings(query.start, query.end);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

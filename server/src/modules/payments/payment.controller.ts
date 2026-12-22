import { NextFunction, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/auth';
import * as paymentService from './payment.service';
import {
  CreatePaymentInput,
  ListPaymentsQuery,
  ReturnSecurityDepositInput,
  UpdatePaymentStatusInput,
} from './payment.validation';

export async function listPayments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await paymentService.listPayments(req.query as unknown as ListPaymentsQuery);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function openPaymentLedger(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await paymentService.openPaymentLedger(
      req.body as { invoiceId: string },
      {
        actorId: req.user?.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? undefined,
      }
    );
    sendSuccess(res, data, 201, 'Payment ledger opened');
  } catch (error) {
    next(error);
  }
}

export async function listPaymentLedgers(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const data = await paymentService.listPaymentLedgers({ q });
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function closePaymentLedger(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await paymentService.closePaymentLedger(req.params.bookingId!, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 200, 'Payment ledger removed');
  } catch (error) {
    next(error);
  }
}

export async function createPayment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await paymentService.createPayment(req.body as CreatePaymentInput, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 201, 'Payment recorded');
  } catch (error) {
    next(error);
  }
}

export async function updatePaymentStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await paymentService.updatePaymentStatus(
      req.params.id!,
      req.body as UpdatePaymentStatusInput,
      {
        actorId: req.user?.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? undefined,
      }
    );
    sendSuccess(res, data, 200, 'Payment status updated');
  } catch (error) {
    next(error);
  }
}

export async function returnSecurityDeposit(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await paymentService.returnSecurityDeposit(
      req.body as ReturnSecurityDepositInput,
      {
        actorId: req.user?.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? undefined,
      }
    );
    sendSuccess(res, data, 201, 'Deposit return processed');
  } catch (error) {
    next(error);
  }
}

export async function downloadReceiptPdf(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { filename, buffer } = await paymentService.generatePaymentReceiptPdf(req.params.id!);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
}

export async function deletePayment(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await paymentService.deletePayment(req.params.id!, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 200, 'Payment deleted');
  } catch (error) {
    next(error);
  }
}


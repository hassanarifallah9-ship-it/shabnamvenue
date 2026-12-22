import { NextFunction, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/auth';
import * as invoiceService from './invoice.service';
import {
  CreateInvoiceInput,
  ListInvoicesQuery,
  UpdateInvoiceStatusInput,
} from './invoice.validation';

export async function listInvoices(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.listInvoices(req.query as unknown as ListInvoicesQuery);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createInvoice(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.createInvoice(req.body as CreateInvoiceInput, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 201, 'Invoice created');
  } catch (error) {
    next(error);
  }
}

export async function updateInvoiceStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await invoiceService.updateInvoiceStatus(
      req.params.id!,
      req.body as UpdateInvoiceStatusInput,
      {
        actorId: req.user?.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? undefined,
      }
    );
    sendSuccess(res, data, 200, 'Invoice status updated');
  } catch (error) {
    next(error);
  }
}

export async function downloadInvoicePdf(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { filename, buffer } = await invoiceService.generateInvoicePdf(req.params.id!);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    next(error);
  }
}

export async function deleteInvoice(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await invoiceService.deleteInvoice(req.params.id!, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 200, 'Invoice deleted');
  } catch (error) {
    next(error);
  }
}


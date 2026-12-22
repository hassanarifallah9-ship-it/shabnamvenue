import { NextFunction, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/auth';
import * as enquiryService from './enquiry.service';
import {
  CreateEnquiryInput,
  ListEnquiriesQuery,
  UpdateEnquiryStatusInput,
} from './enquiry.validation';

export async function submitEnquiry(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await enquiryService.createEnquiry(req.body as CreateEnquiryInput, {
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 201, 'Enquiry submitted successfully');
  } catch (error) {
    next(error);
  }
}

export async function listEnquiries(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await enquiryService.listEnquiries(req.query as unknown as ListEnquiriesQuery);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getEnquiry(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await enquiryService.getEnquiryById(req.params.id!);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function updateEnquiryStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await enquiryService.updateEnquiryStatus(
      req.params.id!,
      req.body as UpdateEnquiryStatusInput,
      {
        actorId: req.user?.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent') ?? undefined,
      }
    );
    sendSuccess(res, data, 200, 'Enquiry status updated');
  } catch (error) {
    next(error);
  }
}

export async function deleteEnquiry(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await enquiryService.deleteEnquiry(req.params.id!, {
      actorId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent') ?? undefined,
    });
    sendSuccess(res, data, 200, 'Enquiry deleted');
  } catch (error) {
    next(error);
  }
}

import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { ContactMessageInput } from '../enquiries/enquiry.validation';
import * as contactService from './contact.service';

export async function submitContact(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await contactService.createContactMessage(req.body as ContactMessageInput, {
      ipAddress: req.ip,
    });
    sendSuccess(res, data, 201, 'Message sent successfully');
  } catch (error) {
    next(error);
  }
}

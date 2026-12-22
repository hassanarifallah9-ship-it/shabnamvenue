import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middleware/validate';
import { contactMessageSchema } from '../enquiries/enquiry.validation';
import * as contactController from './contact.controller';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many contact messages. Please try again later.',
    },
  },
});

router.post(
  '/',
  contactLimiter,
  validate({ body: contactMessageSchema }),
  contactController.submitContact
);

export default router;

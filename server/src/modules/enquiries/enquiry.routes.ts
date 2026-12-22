import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as enquiryController from './enquiry.controller';
import {
  createEnquirySchema,
  listEnquiriesQuerySchema,
  updateEnquiryStatusSchema,
} from './enquiry.validation';

const router = Router();

const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many enquiries submitted. Please try again later.',
    },
  },
});

router.post(
  '/',
  enquiryLimiter,
  validate({ body: createEnquirySchema }),
  enquiryController.submitEnquiry
);

router.get(
  '/',
  authenticate,
  authorize('enquiries:view'),
  validate({ query: listEnquiriesQuerySchema }),
  enquiryController.listEnquiries
);

router.get(
  '/:id',
  authenticate,
  authorize('enquiries:view'),
  enquiryController.getEnquiry
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('enquiries:manage'),
  validate({ body: updateEnquiryStatusSchema }),
  enquiryController.updateEnquiryStatus
);

router.delete(
  '/:id',
  authenticate,
  authorize('enquiries:manage'),
  enquiryController.deleteEnquiry
);

export default router;

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as paymentController from './payment.controller';
import {
  createPaymentSchema,
  listPaymentsQuerySchema,
  openPaymentLedgerSchema,
  returnSecurityDepositSchema,
  updatePaymentStatusSchema,
} from './payment.validation';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  authorize('payments:view'),
  validate({ query: listPaymentsQuerySchema }),
  paymentController.listPayments
);

router.get(
  '/ledgers',
  authorize('payments:view'),
  paymentController.listPaymentLedgers
);

router.post(
  '/ledgers/open',
  authorize('payments:manage'),
  validate({ body: openPaymentLedgerSchema }),
  paymentController.openPaymentLedger
);

router.delete(
  '/ledgers/:bookingId',
  authorize('payments:manage'),
  paymentController.closePaymentLedger
);

router.post(
  '/return-deposit',
  authorize('payments:manage'),
  validate({ body: returnSecurityDepositSchema }),
  paymentController.returnSecurityDeposit
);

router.get(
  '/:id/receipt/pdf',
  authorize('payments:view'),
  paymentController.downloadReceiptPdf
);

router.post(
  '/',
  authorize('payments:manage'),
  validate({ body: createPaymentSchema }),
  paymentController.createPayment
);

router.patch(
  '/:id/status',
  authorize('payments:manage'),
  validate({ body: updatePaymentStatusSchema }),
  paymentController.updatePaymentStatus
);

router.delete(
  '/:id',
  authorize('payments:manage'),
  paymentController.deletePayment
);

export default router;


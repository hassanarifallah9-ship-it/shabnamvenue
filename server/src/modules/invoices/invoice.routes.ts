import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as invoiceController from './invoice.controller';
import {
  createInvoiceSchema,
  listInvoicesQuerySchema,
  updateInvoiceStatusSchema,
} from './invoice.validation';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  authorize('invoices:view'),
  validate({ query: listInvoicesQuerySchema }),
  invoiceController.listInvoices
);

router.post(
  '/',
  authorize('invoices:manage'),
  validate({ body: createInvoiceSchema }),
  invoiceController.createInvoice
);

router.patch(
  '/:id/status',
  authorize('invoices:manage'),
  validate({ body: updateInvoiceStatusSchema }),
  invoiceController.updateInvoiceStatus
);

router.get(
  '/:id/pdf',
  authorize('invoices:view'),
  invoiceController.downloadInvoicePdf
);

router.delete(
  '/:id',
  authorize('invoices:manage'),
  invoiceController.deleteInvoice
);

export default router;


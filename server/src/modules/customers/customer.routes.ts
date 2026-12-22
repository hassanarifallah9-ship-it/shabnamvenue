import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as customerController from './customer.controller';
import {
  createCustomerSchema,
  listCustomersQuerySchema,
  updateCustomerSchema,
} from './customer.validation';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  authorize('customers:view'),
  validate({ query: listCustomersQuerySchema }),
  customerController.listCustomers
);

router.get(
  '/:id',
  authorize('customers:view'),
  customerController.getCustomer
);

router.patch(
  '/:id',
  authorize('customers:manage'),
  validate({ body: updateCustomerSchema }),
  customerController.updateCustomer
);

router.post(
  '/',
  authorize('customers:manage'),
  validate({ body: createCustomerSchema }),
  customerController.createCustomer
);

export default router;

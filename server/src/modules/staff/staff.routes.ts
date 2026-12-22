import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as staffController from './staff.controller';
import {
  conflictCheckSchema,
  createRotaSchema,
  createStaffSchema,
  listRotaQuerySchema,
  listStaffQuerySchema,
  updateRotaSchema,
  updateStaffSchema,
} from './staff.validation';

const router = Router();

router.use(authenticate);

router.get(
  '/rota/bookings',
  authorize('staff:view'),
  staffController.listRotaBookings
);

router.get(
  '/rota',
  authorize('staff:view'),
  validate({ query: listRotaQuerySchema }),
  staffController.listRota
);

router.post(
  '/rota/conflict-check',
  authorize('staff:view'),
  validate({ body: conflictCheckSchema }),
  staffController.checkConflict
);

router.post(
  '/rota',
  authorize('staff:manage'),
  validate({ body: createRotaSchema }),
  staffController.createRota
);

router.patch(
  '/rota/:id',
  authorize('staff:manage'),
  validate({ body: updateRotaSchema }),
  staffController.updateRota
);

router.delete('/rota/:id', authorize('staff:manage'), staffController.deleteRota);

router.get(
  '/',
  authorize('staff:view'),
  validate({ query: listStaffQuerySchema }),
  staffController.listStaff
);

router.post(
  '/',
  authorize('staff:manage'),
  validate({ body: createStaffSchema }),
  staffController.createStaff
);

router.patch(
  '/:id',
  authorize('staff:manage'),
  validate({ body: updateStaffSchema }),
  staffController.updateStaff
);

router.delete('/:id', authorize('staff:manage'), staffController.deleteStaff);

export default router;
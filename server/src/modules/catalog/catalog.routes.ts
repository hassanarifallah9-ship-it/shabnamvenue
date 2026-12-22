import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as catalogController from './catalog.controller';

const router = Router();

const packageInclusionSchema = z.object({
  id: z.string().min(1).optional(),
  label: z.string().min(1).max(255),
  isIncluded: z.boolean(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
});

const updatePackageSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  tagline: z.string().max(255).nullable().optional(),
  description: z.string().max(5000).nullable().optional(),
  pricePence: z.number().int().min(0).max(100_000_000).nullable().optional(),
  capacityMin: z.coerce.number().int().min(1).max(1000).optional(),
  capacityMax: z.coerce.number().int().min(1).max(1000).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  inclusions: z.array(packageInclusionSchema).max(50).optional(),
});

const updateCateringPackageSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(5000).nullable().optional(),
  pricePence: z.number().int().min(0).max(10_000_000).optional(),
  isActive: z.boolean().optional(),
});

router.get('/packages', catalogController.getPackages);
router.get('/catering-packages', catalogController.getCateringPackages);
router.get('/menu', catalogController.getMenu);
router.get('/facilities', catalogController.getFacilities);

router.get(
  '/admin/packages',
  authenticate,
  authorize('packages:view'),
  catalogController.getAdminPackages
);

router.patch(
  '/admin/packages/:id',
  authenticate,
  authorize('packages:manage'),
  validate({ body: updatePackageSchema }),
  catalogController.updateAdminPackage
);

router.get(
  '/admin/catering',
  authenticate,
  authorize('catering:view'),
  catalogController.getAdminCatering
);

router.patch(
  '/admin/catering-packages/:id',
  authenticate,
  authorize('catering:manage'),
  validate({ body: updateCateringPackageSchema }),
  catalogController.updateAdminCateringPackage
);

export default router;

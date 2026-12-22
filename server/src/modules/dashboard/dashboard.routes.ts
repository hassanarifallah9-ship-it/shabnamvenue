import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import * as dashboardController from './dashboard.controller';

const router = Router();

router.use(authenticate);
router.get('/stats', authorize('dashboard:view'), dashboardController.getStats);

export default router;


import { NextFunction, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/auth';
import * as dashboardService from './dashboard.service';

export async function getStats(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await dashboardService.getDashboardStats();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}


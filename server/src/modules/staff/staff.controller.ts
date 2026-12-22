import { NextFunction, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/auth';
import * as staffService from './staff.service';
import {
  ConflictCheckInput,
  CreateRotaInput,
  CreateStaffInput,
  ListRotaQuery,
  ListStaffQuery,
  UpdateRotaInput,
  UpdateStaffInput,
} from './staff.validation';

export async function listStaff(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.listStaff(req.query as unknown as ListStaffQuery);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createStaff(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.createStaff(req.body as CreateStaffInput);
    sendSuccess(res, data, 201, 'Staff member created');
  } catch (error) {
    next(error);
  }
}

export async function updateStaff(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.updateStaff(req.params.id!, req.body as UpdateStaffInput);
    sendSuccess(res, data, 200, 'Staff member updated');
  } catch (error) {
    next(error);
  }
}

export async function deleteStaff(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.deleteStaff(req.params.id!);
    sendSuccess(res, data, 200, 'Staff member deleted');
  } catch (error) {
    next(error);
  }
}

export async function listRota(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.listRota(req.query as unknown as ListRotaQuery);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function listRotaBookings(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await staffService.listConfirmedBookingsForRota();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function checkConflict(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.checkRotaConflict(req.body as ConflictCheckInput);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createRota(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.createRotaAssignment(req.body as CreateRotaInput);
    sendSuccess(res, data, 201, 'Staff assigned');
  } catch (error) {
    next(error);
  }
}

export async function updateRota(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.updateRotaAssignment(
      req.params.id!,
      req.body as UpdateRotaInput
    );
    sendSuccess(res, data, 200, 'Assignment updated');
  } catch (error) {
    next(error);
  }
}

export async function deleteRota(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await staffService.deleteRotaAssignment(req.params.id!);
    sendSuccess(res, data, 200, 'Assignment removed');
  } catch (error) {
    next(error);
  }
}
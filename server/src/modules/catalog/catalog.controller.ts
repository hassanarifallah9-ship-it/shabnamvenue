import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import * as catalogService from './catalog.service';

export async function getPackages(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.listVenuePackages();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getCateringPackages(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.listCateringPackages();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getMenu(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.listMenu();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getFacilities(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.listFacilities();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getAdminPackages(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.listAdminVenuePackages();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function updateAdminPackage(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.updateAdminVenuePackage(
      req.params.id!,
      req.body as catalogService.UpdateVenuePackageInput
    );
    sendSuccess(res, data, 200, 'Package updated');
  } catch (error) {
    next(error);
  }
}

export async function getAdminCatering(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await catalogService.listAdminCateringCatalog();
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function updateAdminCateringPackage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await catalogService.updateAdminCateringPackage(
      req.params.id!,
      req.body as catalogService.UpdateCateringPackageInput
    );
    sendSuccess(res, data, 200, 'Catering package updated');
  } catch (error) {
    next(error);
  }
}

import { NextFunction, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthenticatedRequest } from '../../middleware/auth';
import * as customerService from './customer.service';
import {
  CreateCustomerInput,
  ListCustomersQuery,
  UpdateCustomerInput,
} from './customer.validation';

export async function listCustomers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await customerService.listCustomers(req.query as unknown as ListCustomersQuery);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function getCustomer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await customerService.getCustomerById(req.params.id!);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await customerService.updateCustomer(
      req.params.id!,
      req.body as UpdateCustomerInput
    );
    sendSuccess(res, data, 200, 'Customer updated');
  } catch (error) {
    next(error);
  }
}

export async function createCustomer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = await customerService.createCustomer(req.body as CreateCustomerInput);
    sendSuccess(res, data, 201, 'Customer created');
  } catch (error) {
    next(error);
  }
}

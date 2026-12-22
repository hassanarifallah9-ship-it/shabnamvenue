import { NextFunction, Response } from 'express';
import { env } from '../../config/env';
import { AuthenticatedRequest } from '../../middleware/auth';
import { AppError } from '../../utils/AppError';
import { sendSuccess } from '../../utils/apiResponse';
import * as authService from './auth.service';
import {
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
} from './auth.validation';

const ACCESS_COOKIE = 'access_token';
const REFRESH_COOKIE = 'refresh_token';

function cookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE || env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: maxAgeMs,
    path: '/',
  };
}

function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  // Access token ~15m default; refresh ~7d
  res.cookie(ACCESS_COOKIE, accessToken, cookieOptions(15 * 60 * 1000));
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(7 * 24 * 60 * 60 * 1000));
}

function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, { path: '/' });
  res.clearCookie(REFRESH_COOKIE, { path: '/' });
}

function requestMeta(req: AuthenticatedRequest) {
  return {
    ipAddress: req.ip,
    userAgent: req.get('user-agent') ?? undefined,
  };
}

export async function login(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.login(req.body as LoginInput, requestMeta(req));
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user }, 200, 'Login successful');
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    await authService.logout(refreshToken, req.user?.id);
    clearAuthCookies(res);
    sendSuccess(res, null, 200, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
}

export async function refresh(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    if (!refreshToken) {
      clearAuthCookies(res);
      throw new AppError(401, 'UNAUTHORIZED', 'Refresh token required');
    }

    const result = await authService.refreshSession(refreshToken, requestMeta(req));
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user }, 200, 'Session refreshed');
  } catch (error) {
    clearAuthCookies(res);
    next(error);
  }
}

export async function me(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
    const user = await authService.getCurrentUser(req.user.id);
    sendSuccess(res, { user });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.forgotPassword(
      req.body as ForgotPasswordInput,
      requestMeta(req)
    );
    sendSuccess(
      res,
      result,
      200,
      'If an account exists for that email, password reset instructions have been sent'
    );
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await authService.resetPassword(req.body as ResetPasswordInput, requestMeta(req));
    clearAuthCookies(res);
    sendSuccess(res, null, 200, 'Password has been reset successfully');
  } catch (error) {
    next(error);
  }
}

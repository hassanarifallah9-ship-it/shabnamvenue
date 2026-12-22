import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { AuthUserPayload, JwtAccessPayload, JwtRefreshPayload } from '../../types/api';
import { AppError } from '../../utils/AppError';
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../../utils/crypto';
import { createAuditLog } from '../../services/audit.service';
import {
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
} from './auth.validation';

function parseDurationToMs(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match?.[1] || !match[2]) {
    return 15 * 60 * 1000;
  }
  const value = Number(match[1]);
  const unit = match[2] as 's' | 'm' | 'h' | 'd';
  const multipliers: Record<'s' | 'm' | 'h' | 'd', number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

async function getUserAuthContext(userId: string): Promise<AuthUserPayload> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User not found');
  }

  const roles = user.roles.map((ur) => ur.role.name);
  const permissionSet = new Set<string>();
  for (const ur of user.roles) {
    for (const rp of ur.role.permissions) {
      permissionSet.add(rp.permission.code);
    }
  }

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roles,
    permissions: Array.from(permissionSet),
  };
}

function signAccessToken(user: AuthUserPayload): string {
  const payload: JwtAccessPayload = {
    sub: user.id,
    email: user.email,
    roles: user.roles,
    permissions: user.permissions,
    type: 'access',
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as jwt.SignOptions);
}

async function createRefreshToken(
  userId: string,
  meta?: { userAgent?: string; ipAddress?: string }
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSecureToken(48);
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN));

  const record = await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      userAgent: meta?.userAgent ?? null,
      ipAddress: meta?.ipAddress ?? null,
    },
  });

  const payload: JwtRefreshPayload = {
    sub: userId,
    tokenId: record.id,
    type: 'refresh',
  };

  const signed = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);

  return { token: signed, expiresAt };
}

export async function login(
  input: LoginInput,
  meta?: { userAgent?: string; ipAddress?: string }
): Promise<{ user: AuthUserPayload; accessToken: string; refreshToken: string }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  if (user.status === 'LOCKED' || (user.lockedUntil && user.lockedUntil > new Date())) {
    throw new AppError(
      403,
      'ACCOUNT_LOCKED',
      'Account is temporarily locked due to failed login attempts'
    );
  }

  if (user.status !== 'ACTIVE') {
    throw new AppError(403, 'ACCOUNT_INACTIVE', 'Account is inactive');
  }

  const valid = await verifyPassword(user.passwordHash, input.password);

  if (!valid) {
    const failedCount = user.failedLoginCount + 1;
    const shouldLock = failedCount >= env.MAX_FAILED_LOGINS;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: failedCount,
        ...(shouldLock
          ? {
              status: 'LOCKED',
              lockedUntil: new Date(
                Date.now() + env.LOCKOUT_DURATION_MINUTES * 60 * 1000
              ),
            }
          : {}),
      },
    });

    await createAuditLog({
      actorId: user.id,
      action: 'AUTH_LOGIN_FAILED',
      entityType: 'User',
      entityId: user.id,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
      metadata: { failedCount, locked: shouldLock },
    });

    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginCount: 0,
      lockedUntil: null,
      status: 'ACTIVE',
      lastLoginAt: new Date(),
    },
  });

  const authUser = await getUserAuthContext(user.id);
  const accessToken = signAccessToken(authUser);
  const refresh = await createRefreshToken(user.id, meta);

  await createAuditLog({
    actorId: user.id,
    action: 'AUTH_LOGIN_SUCCESS',
    entityType: 'User',
    entityId: user.id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
  });

  return {
    user: authUser,
    accessToken,
    refreshToken: refresh.token,
  };
}

export async function refreshSession(
  refreshToken: string,
  meta?: { userAgent?: string; ipAddress?: string }
): Promise<{ user: AuthUserPayload; accessToken: string; refreshToken: string }> {
  let payload: JwtRefreshPayload;

  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtRefreshPayload;
  } catch {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired refresh token');
  }

  if (payload.type !== 'refresh') {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid token type');
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { id: payload.tokenId },
  });

  if (!stored || stored.userId !== payload.sub || stored.revokedAt) {
    throw new AppError(401, 'UNAUTHORIZED', 'Refresh token revoked or invalid');
  }

  if (stored.expiresAt < new Date()) {
    throw new AppError(401, 'UNAUTHORIZED', 'Refresh token expired');
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const authUser = await getUserAuthContext(payload.sub);
  const accessToken = signAccessToken(authUser);
  const newRefresh = await createRefreshToken(payload.sub, meta);

  return {
    user: authUser,
    accessToken,
    refreshToken: newRefresh.token,
  };
}

export async function logout(refreshToken?: string, actorId?: string): Promise<void> {
  if (!refreshToken) {
    return;
  }

  try {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtRefreshPayload;
    await prisma.refreshToken.updateMany({
      where: { id: payload.tokenId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await createAuditLog({
      actorId: actorId ?? payload.sub,
      action: 'AUTH_LOGOUT',
      entityType: 'User',
      entityId: payload.sub,
    });
  } catch {
    // Token already invalid — treat as logged out
  }
}

export async function getCurrentUser(userId: string): Promise<AuthUserPayload> {
  return getUserAuthContext(userId);
}

export async function forgotPassword(
  input: ForgotPasswordInput,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<{ resetToken?: string }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });

  // Always return success to avoid email enumeration
  if (!user || user.status === 'INACTIVE') {
    return {};
  }

  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + env.PASSWORD_RESET_EXPIRES_MINUTES * 60 * 1000
  );

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  await createAuditLog({
    actorId: user.id,
    action: 'AUTH_PASSWORD_RESET_REQUESTED',
    entityType: 'User',
    entityId: user.id,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
  });

  // In development/test, return token for testing (no email service yet)
  if (env.NODE_ENV !== 'production') {
    return { resetToken: rawToken };
  }

  return {};
}

export async function resetPassword(
  input: ResetPasswordInput,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<void> {
  const tokenHash = hashToken(input.token);

  const record = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });

  if (!record) {
    throw new AppError(400, 'INVALID_TOKEN', 'Invalid or expired password reset token');
  }

  const passwordHash = await hashPassword(input.password);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: {
        passwordHash,
        passwordChangedAt: new Date(),
        failedLoginCount: 0,
        lockedUntil: null,
        status: 'ACTIVE',
      },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.refreshToken.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await createAuditLog({
    actorId: record.userId,
    action: 'AUTH_PASSWORD_RESET_COMPLETED',
    entityType: 'User',
    entityId: record.userId,
    ipAddress: meta?.ipAddress,
    userAgent: meta?.userAgent,
  });
}

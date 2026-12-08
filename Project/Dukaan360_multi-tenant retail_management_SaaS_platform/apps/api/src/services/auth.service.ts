import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import { ROLE_PERMISSIONS, canAccessPermission as sharedCanAccessPermission } from '@dukaan360/permissions';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AuthRepository } from '../repositories/auth.repository.js';

export type RoleName = 'SUPER_ADMIN' | 'SUB_ADMIN' | 'SHOP_OWNER' | 'SHOP_EMPLOYEE';

export type SessionTokenPayload = {
  sub: string;
  tenantId?: string | null;
  role: RoleName | string;
  permissions: string[];
  sessionId: string;
};

export function buildSessionTokenPayload({ sub, tenantId, role, permissions, sessionId }: SessionTokenPayload) {
  return {
    sub,
    tenantId,
    role,
    permissions,
    sessionId,
  };
}

export function getRolePermissions(role: string) {
  const normalizedRole = role.toUpperCase();
  return ROLE_PERMISSIONS[normalizedRole] ?? [];
}

export function canAccessPermission(role: string, permission: string) {
  return sharedCanAccessPermission(role, permission as Parameters<typeof sharedCanAccessPermission>[1]);
}

export async function hashPassword(password: string) {
  return argon2.hash(password);
}

export async function verifyPassword(password: string, hash: string) {
  return argon2.verify(hash, password);
}

export function signAccessToken(payload: object) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.accessTokenExpiry as jwt.SignOptions['expiresIn'] });
}

export function signRefreshToken(payload: object) {
  return jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.refreshTokenExpiry as jwt.SignOptions['expiresIn'] });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.jwtSecret) as Record<string, unknown>;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.jwtRefreshSecret) as Record<string, unknown>;
}

export function createSafeSessionKey() {
  return crypto.randomBytes(32).toString('hex');
}

export function createRandomToken() {
  return crypto.randomBytes(24).toString('hex');
}

export class AuthService {
  constructor(private readonly repository = new AuthRepository()) {}

  async bootstrapSuperAdmin(input: {
    email: string;
    fullName: string;
    password: string;
    tenantName?: string;
    tenantSlug?: string;
    phone?: string;
    bootstrapSecret: string;
  }) {
    if (input.bootstrapSecret !== env.bootstrapSecret) {
      throw new Error('Invalid bootstrap secret');
    }

    const superAdminCount = await this.repository.getActiveSuperAdminCount();

    if (superAdminCount > 0) {
      throw new Error('A Super Admin identity already exists');
    }

    const tenantSlug = input.tenantSlug ?? 'dukaan360-bootstrap';
    const tenantName = input.tenantName ?? 'Dukaan360 Bootstrap';

    const tenant = await prisma.tenant.create({
      data: {
        name: tenantName,
        slug: tenantSlug,
        status: 'ACTIVE',
      },
    });

    const passwordHash = await hashPassword(input.password);
    const user = await this.repository.createUser({
      email: input.email,
      fullName: input.fullName,
      phone: input.phone ?? null,
      password: passwordHash,
      tenantId: tenant.id,
      isActive: true,
      mfaEnabled: true,
    });

    const role = await this.repository.findRoleByName('SUPER_ADMIN', tenant.id);
    if (!role) {
      const createdRole = await this.repository.createRole({
        name: 'SUPER_ADMIN',
        tenantId: tenant.id,
        description: 'System-wide administrator',
        isSystem: true,
      });
      await this.repository.assignRoleToUser(user.id, createdRole.id);
    } else {
      await this.repository.assignRoleToUser(user.id, role.id);
    }

    await this.repository.createAuditLog({
      tenantId: tenant.id,
      userId: user.id,
      action: 'CREATE',
      entityType: 'USER',
      entityId: user.id,
      details: { event: 'bootstrap_super_admin' },
    });

    return { user, tenant };
  }

  async loginUser(input: {
    email: string;
    password: string;
    tenantId?: string;
    userAgent?: string;
    ipAddress?: string;
    deviceName?: string;
    mfaCode?: string;
  }) {
    const user = (await this.repository.findUserByEmail(input.email)) as any;
    if (!user || !user.password) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await verifyPassword(input.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const roleName = user.roles?.[0]?.role?.name ?? 'SHOP_EMPLOYEE';
    if (roleName === 'SUPER_ADMIN' && !!user.mfaEnabled && !input.mfaCode) {
      throw new Error('MFA code required for Super Admin login');
    }

    const permissions = getRolePermissions(roleName);
    const sessionId = createSafeSessionKey();
    const accessToken = signAccessToken({
      sub: user.id,
      tenantId: user.tenantId,
      role: roleName,
      permissions,
      sessionId,
    });
    const refreshToken = signRefreshToken({
      sub: user.id,
      tenantId: user.tenantId,
      role: roleName,
      sessionId,
    });

    await this.repository.createSession({
      userId: user.id,
      tenantId: user.tenantId,
      sessionKey: sessionId,
      userAgent: input.userAgent ?? null,
      ipAddress: input.ipAddress ?? null,
      deviceName: input.deviceName ?? null,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await this.repository.createAuditLog({
      tenantId: user.tenantId,
      userId: user.id,
      action: 'LOGIN',
      entityType: 'AUTH',
      entityId: user.id,
      details: { email: user.email, role: roleName },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        tenantId: user.tenantId,
        role: roleName,
        permissions,
        mfaEnabled: user.mfaEnabled,
      },
    };
  }

  async refreshSession(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);
    const userId = String(payload.sub ?? payload.id ?? '');

    if (!userId) {
      throw new Error('Invalid refresh token');
    }

    const user = (await this.repository.findUserById(userId)) as any;
    if (!user) {
      throw new Error('User not found');
    }

    const sessionId = String(payload.sessionId ?? createSafeSessionKey());
    const roleName = user.roles?.[0]?.role?.name ?? 'SHOP_EMPLOYEE';
    const permissions = getRolePermissions(roleName);
    const accessToken = signAccessToken({
      sub: user.id,
      tenantId: user.tenantId,
      role: roleName,
      permissions,
      sessionId,
    });

    return { accessToken };
  }

  async logoutUser(userId: string, sessionId?: string) {
    if (sessionId) {
      await this.repository.revokeSession(sessionId);
    }

    return true;
  }

  async requestPasswordReset(email: string) {
    const user = (await this.repository.findUserByEmail(email)) as any;
    if (!user) {
      return { success: true };
    }

    const rawToken = createRandomToken();
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    return {
      success: true,
      token: rawToken,
      tokenHash,
    };
  }

  async resetPassword(token: string, password: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const resetToken = (await (prisma as any).passwordResetToken.findFirst({
      where: { tokenHash },
      include: { user: true },
    })) as any;

    if (!resetToken || !resetToken.user) {
      throw new Error('Invalid reset token');
    }

    const updatedPassword = await hashPassword(password);
    await prisma.user.update({
      where: { id: resetToken.user.id },
      data: { password: updatedPassword },
    });

    return { success: true };
  }
}

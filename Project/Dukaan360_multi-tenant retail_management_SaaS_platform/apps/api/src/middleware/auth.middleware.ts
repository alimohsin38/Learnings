import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { canAccessPermission } from '../services/auth.service.js';

export type AuthUser = {
  id: string;
  tenantId?: string | null;
  role: string;
  permissions: string[];
  sessionId?: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const headerToken = req.headers.authorization?.replace('Bearer ', '').trim();
  const cookieToken = req.cookies?.accessToken;
  const token = headerToken ?? cookieToken;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as AuthUser & { sub: string; tenantId?: string | null; role: string; permissions?: string[]; sessionId?: string };

    req.user = {
      id: payload.sub ?? payload.id,
      tenantId: payload.tenantId ?? null,
      role: payload.role ?? 'SHOP_EMPLOYEE',
      permissions: payload.permissions ?? [],
      sessionId: payload.sessionId,
    };

    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

export function authorizeRole(roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const userRole = req.user.role.toUpperCase();
    const allowedRoles = roles.map((role) => role.toUpperCase());

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ success: false, message: 'You do not have access to this resource' });
    }

    return next();
  };
}

export function authorizePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const hasPermissionFromRole = canAccessPermission(req.user.role, permission);
    const hasPermissionFromClaim = req.user.permissions?.includes(permission) ?? false;

    if (!hasPermissionFromRole && !hasPermissionFromClaim) {
      return res.status(403).json({ success: false, message: 'Permission denied' });
    }

    return next();
  };
}

export function validateRequest(schema: { safeParse: (input: unknown) => { success: true; data: any } | { success: false; error: { flatten: () => unknown } } }, target: 'body' | 'query' | 'params' = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        details: result.error.flatten(),
      });
    }

    req[target] = result.data;
    return next();
  };
}

export function authorizeTenantScope(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  if (req.user.role === 'SUPER_ADMIN') {
    return next();
  }

  const requestedTenantId = req.params.tenantId ?? req.body?.tenantId ?? req.query?.tenantId;

  if (requestedTenantId && req.user.tenantId && requestedTenantId !== req.user.tenantId) {
    return res.status(403).json({ success: false, message: 'Tenant access denied' });
  }

  return next();
}

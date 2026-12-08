import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from './errorHandler';

export type AppJwtUser = {
  sub: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
};

export interface AuthenticatedRequest extends Request {
  user?: AppJwtUser;
}

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    throw new AppError(401, 'Authentication token is required');
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as Partial<AppJwtUser> & { sub?: string };

    if (!decoded.sub || !decoded.email || !decoded.role) {
      throw new AppError(401, 'Invalid authentication token');
    }

    req.user = {
      sub: String(decoded.sub),
      email: String(decoded.email),
      name: String(decoded.name ?? decoded.email.split('@')[0] ?? 'User'),
      role: decoded.role as 'customer' | 'admin',
    };

    next();
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }
}

export function requireAdmin(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    throw new AppError(403, 'Admin access is required');
  }

  next();
}

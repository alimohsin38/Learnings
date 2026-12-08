import express from 'express';
import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { authenticate, authorizePermission, authorizeRole, authorizeTenantScope, validateRequest } from '../middleware/auth.middleware.js';
import { hashPassword, verifyPassword, canAccessPermission, buildSessionTokenPayload } from '../services/auth.service.js';
import { loginSchema, resetPasswordSchema } from '../validators/auth.validator.js';

describe('auth foundation', () => {
  it('hashes and verifies password securely', async () => {
    const password = 'StrongPass@123';
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword('wrong-password', hash)).toBe(false);
  });

  it('builds a JWT session payload with the correct tenant and role', () => {
    const payload = buildSessionTokenPayload({
      sub: 'user-123',
      tenantId: 'tenant-456',
      role: 'SHOP_OWNER',
      permissions: ['shop:read', 'shop:write'],
      sessionId: 'session-abc',
    });

    expect(payload.sub).toBe('user-123');
    expect(payload.tenantId).toBe('tenant-456');
    expect(payload.role).toBe('SHOP_OWNER');
    expect(payload.permissions).toContain('shop:read');
  });

  it('authorizes role and permission enforcement middleware', async () => {
    const app = express();

    app.use((req, _res, next) => {
      req.user = {
        id: 'user-1',
        tenantId: 'tenant-1',
        role: 'SHOP_OWNER',
        permissions: ['shop:read', 'shop:write'],
      };
      next();
    });

    app.get('/role-check', authorizeRole(['SHOP_OWNER']), (_req, res) => {
      res.status(200).json({ ok: true });
    });

    app.get('/permission-check', authorizePermission('shop:write'), (_req, res) => {
      res.status(200).json({ ok: true });
    });

    await request(app).get('/role-check').expect(200);
    await request(app).get('/permission-check').expect(200);
  });

  it('validates request payloads with zod', async () => {
    const app = express();
    app.use(express.json());

    app.post('/login', validateRequest(loginSchema), (_req, res) => {
      res.status(200).json({ ok: true });
    });

    await request(app).post('/login').send({ email: 'admin@example.com', password: 'StrongPass@123' }).expect(200);
    await request(app).post('/login').send({ email: 'bad-email', password: '' }).expect(400);
  });

  it('enforces cross-tenant access restrictions', async () => {
    const app = express();

    app.use((req, _res, next) => {
      req.user = {
        id: 'user-tenant-a',
        tenantId: 'tenant-a',
        role: 'SUB_ADMIN',
        permissions: ['shop:read'],
      };
      next();
    });

    app.get('/tenant/:tenantId', authorizeTenantScope, (req, res) => {
      res.status(200).json({ ok: req.params.tenantId === req.user?.tenantId });
    });

    await request(app).get('/tenant/tenant-a').expect(200);
    await request(app).get('/tenant/tenant-b').expect(403);
  });

  it('supports reset password validation', () => {
    const result = resetPasswordSchema.safeParse({
      token: 'token-123',
      password: 'StrongPass@123',
      confirmPassword: 'StrongPass@123',
    });

    expect(result.success).toBe(true);
    expect(canAccessPermission('SUPER_ADMIN', 'tenant:create')).toBe(true);
  });
});

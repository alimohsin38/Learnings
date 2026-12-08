import type { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';

export class AuthController {
  constructor(private readonly service = new AuthService()) {}

  bootstrap = async (req: Request, res: Response) => {
    try {
      const result = await this.service.bootstrapSuperAdmin(req.body);
      res.status(201).json({ success: true, data: result, message: 'Super admin bootstrapped successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Bootstrap failed';
      res.status(400).json({ success: false, message });
    }
  };

  login = async (req: Request, res: Response) => {
    try {
      const result = await this.service.loginUser({
        email: req.body.email,
        password: req.body.password,
        tenantId: req.body.tenantId,
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
        deviceName: req.headers['x-device-name'] as string | undefined,
        mfaCode: req.body.mfaCode,
      });

      res.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
      });

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.status(200).json({ success: true, data: result.user, message: 'Login successful' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      res.status(401).json({ success: false, message });
    }
  };

  logout = async (req: Request, res: Response) => {
    try {
      if (req.user?.id) {
        await this.service.logoutUser(req.user.id, req.user.sessionId);
      }
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      res.status(400).json({ success: false, message });
    }
  };

  refresh = async (req: Request, res: Response) => {
    try {
      const refreshToken = req.cookies?.refreshToken ?? req.body.refreshToken;
      const result = await this.service.refreshSession(refreshToken);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Refresh failed';
      res.status(401).json({ success: false, message });
    }
  };

  forgotPassword = async (req: Request, res: Response) => {
    try {
      const result = await this.service.requestPasswordReset(req.body.email);
      res.status(200).json({ success: true, data: result, message: 'Password reset instructions sent' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Password reset failed';
      res.status(400).json({ success: false, message });
    }
  };

  resetPassword = async (req: Request, res: Response) => {
    try {
      const result = await this.service.resetPassword(req.body.token, req.body.password);
      res.status(200).json({ success: true, data: result, message: 'Password updated successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Reset failed';
      res.status(400).json({ success: false, message });
    }
  };

  me = async (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: req.user ?? null });
  };
}

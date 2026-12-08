import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { User } from '../models/User';
import type { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { generateCaptchaChallenge, verifyCaptcha } from '../services/captchaService';
import { sendPasswordResetEmail } from '../services/emailService';
import { objectIdSchema } from '../validators/schemas';

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  captchaToken: z.string().optional(),
  captchaAnswer: z.union([z.string(), z.number()]).optional(),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['customer', 'admin']).optional(),
  captchaToken: z.string().optional(),
  captchaAnswer: z.union([z.string(), z.number()]).optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  captchaToken: z.string().optional(),
  captchaAnswer: z.union([z.string(), z.number()]).optional(),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  resetCode: z.string().trim().min(4, 'Reset code is required'),
  newPassword: z.string().trim().min(6, 'Password must be at least 6 characters'),
  captchaToken: z.string().optional(),
  captchaAnswer: z.union([z.string(), z.number()]).optional(),
});

function getMainAdminEmail(): string {
  return (process.env.MAIN_ADMIN_EMAIL ?? 'admin@shopphere.com').trim().toLowerCase();
}

function ensureRoleManagementPermission(req: AuthenticatedRequest, targetUser?: { _id?: unknown; email?: string }): void {
  const actingUserEmail = req.user?.email?.trim().toLowerCase();
  const mainAdminEmail = getMainAdminEmail();

  if (!actingUserEmail || actingUserEmail !== mainAdminEmail) {
    throw new AppError(403, 'Only the default admin can manage user roles.');
  }

  if (targetUser && targetUser._id && req.user?.sub && String(targetUser._id) === req.user.sub) {
    throw new AppError(403, 'You cannot change your own role.');
  }
}

function serializeUser(user: { _id: unknown; name: string; email: string; role: 'customer' | 'admin' }) {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function issueJwt(user: { _id: unknown; name: string; email: string; role: 'customer' | 'admin' }) {
  return jwt.sign({ sub: String(user._id), email: user.email, name: user.name, role: user.role }, env.JWT_SECRET, { expiresIn: '7d' });
}

function validateCaptcha(token: string | undefined, answer: string | number | undefined): void {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  if (!token || answer === undefined || answer === null || answer === '') {
    throw new AppError(400, 'Robot verification is required');
  }

  if (!verifyCaptcha(token, String(answer))) {
    throw new AppError(400, 'Robot verification failed. Please try again.');
  }
}

export function getCaptchaChallenge(_req: any, res: any): void {
  res.status(200).json({
    success: true,
    data: generateCaptchaChallenge(),
  });
}

export async function registerUser(req: any, res: any): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid registration payload');
  }

  validateCaptcha(parsed.data.captchaToken, parsed.data.captchaAnswer);

  const { name, email, password, role } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new AppError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    role: role ?? 'customer',
  });

  const token = issueJwt(user);

  res.status(201).json({
    success: true,
    data: {
      token,
      user: serializeUser(user),
    },
  });
}

export async function getCurrentUser(req: AuthenticatedRequest, res: any): Promise<void> {
  if (!req.user) {
    throw new AppError(401, 'User is not authenticated');
  }

  const user = await User.findById(req.user.sub).lean();

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  res.status(200).json({
    success: true,
    data: {
      user: serializeUser(user),
    },
  });
}

export async function login(req: any, res: any): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid login payload');
  }

  validateCaptcha(parsed.data.captchaToken, parsed.data.captchaAnswer);

  const normalizedEmail = parsed.data.email.toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw new AppError(401, 'Create an account first before logging in.');
  }

  const isValidPassword = await bcrypt.compare(parsed.data.password, user.passwordHash);

  if (!isValidPassword) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = issueJwt(user);

  res.status(200).json({
    success: true,
    data: {
      token,
      user: serializeUser(user),
    },
  });
}

export async function getAdminUsers(_req: AuthenticatedRequest, res: any): Promise<void> {
  const users = await User.find().sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    data: users.map((user) => serializeUser(user)),
  });
}

export async function createAdminUser(req: AuthenticatedRequest, res: any): Promise<void> {
  const parsed = z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Valid email is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['customer', 'admin']).optional(),
  }).safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid user payload');
  }

  if (parsed.data.role === 'admin' && req.user?.email?.toLowerCase() !== getMainAdminEmail()) {
    throw new AppError(403, 'Only the default admin can create admin users.');
  }

  const existingUser = await User.findOne({ email: parsed.data.email.toLowerCase() });

  if (existingUser) {
    throw new AppError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    passwordHash: await bcrypt.hash(parsed.data.password, 10),
    role: parsed.data.role ?? 'customer',
  });

  res.status(201).json({
    success: true,
    data: serializeUser(user),
  });
}

export async function updateAdminUser(req: AuthenticatedRequest, res: any): Promise<void> {
  const parsed = z.object({
    id: objectIdSchema,
    name: z.string().trim().min(2, 'Name must be at least 2 characters').optional(),
    email: z.string().trim().email('Valid email is required').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
    role: z.enum(['customer', 'admin']).optional(),
  }).safeParse({ id: req.params.id, ...req.body });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid user update');
  }

  const user = await User.findById(parsed.data.id);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  const mainAdminEmail = getMainAdminEmail();
  if (user.email.toLowerCase() === mainAdminEmail && parsed.data.role && parsed.data.role !== 'admin') {
    throw new AppError(403, 'The main admin cannot be demoted from admin role.');
  }

  const roleIsChanging = parsed.data.role !== undefined && parsed.data.role !== user.role;
  if (roleIsChanging) {
    ensureRoleManagementPermission(req, user);
  }

  if (parsed.data.name) user.name = parsed.data.name;
  if (parsed.data.email) user.email = parsed.data.email.toLowerCase();
  if (parsed.data.role) user.role = parsed.data.role;
  if (parsed.data.password && parsed.data.password.trim().length >= 6) {
    user.passwordHash = await bcrypt.hash(parsed.data.password, 10);
  }

  await user.save();

  res.status(200).json({
    success: true,
    data: serializeUser(user),
  });
}

export async function deleteAdminUser(req: AuthenticatedRequest, res: any): Promise<void> {
  const parsed = z.object({ id: objectIdSchema }).safeParse({ id: req.params.id });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid user deletion');
  }

  const user = await User.findById(parsed.data.id);

  if (!user) {
    throw new AppError(404, 'User not found');
  }

  if (user.email.toLowerCase() === getMainAdminEmail()) {
    throw new AppError(403, 'The main admin account cannot be deleted.');
  }

  ensureRoleManagementPermission(req, user);

  await User.findByIdAndDelete(parsed.data.id);

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
}

export async function requestPasswordReset(req: any, res: any): Promise<void> {
  const parsed = forgotPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid password reset request');
  }

  validateCaptcha(parsed.data.captchaToken, parsed.data.captchaAnswer);

  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });

  if (!user) {
    res.status(200).json({
      success: true,
      data: {
        message: 'If this email is registered, a reset code has been generated.',
      },
    });
    return;
  }

  const resetCode = crypto.randomInt(100000, 999999).toString();
  const resetToken = crypto.createHash('sha256').update(resetCode).digest('hex');

  user.resetToken = resetToken;
  user.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const emailResult = await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetCode,
  });

  res.status(200).json({
    success: true,
    data: {
      message: 'A reset code has been generated for your account.',
      resetCode: process.env.NODE_ENV !== 'production' ? resetCode : undefined,
      emailPreviewUrl: emailResult?.previewUrl ?? null,
      expiresAt: user.resetTokenExpiresAt,
    },
  });
}

export async function resetPassword(req: any, res: any): Promise<void> {
  const parsed = resetPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid password reset payload');
  }

  validateCaptcha(parsed.data.captchaToken, parsed.data.captchaAnswer);

  const normalizedEmail = parsed.data.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user || !user.resetToken || !user.resetTokenExpiresAt) {
    throw new AppError(400, 'The reset code is invalid or has expired.');
  }

  const trimmedResetCode = parsed.data.resetCode.trim();
  const resetCodeHash = crypto.createHash('sha256').update(trimmedResetCode).digest('hex');

  if (resetCodeHash !== user.resetToken || new Date(user.resetTokenExpiresAt).getTime() < Date.now()) {
    throw new AppError(400, 'The reset code is invalid or has expired.');
  }

  user.passwordHash = await bcrypt.hash(parsed.data.newPassword.trim(), 10);
  user.resetToken = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    data: {
      message: 'Password updated successfully. You can now log in.',
    },
  });
}

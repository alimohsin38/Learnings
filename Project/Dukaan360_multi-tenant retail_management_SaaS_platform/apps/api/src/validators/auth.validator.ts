import { z } from 'zod';

export const bootstrapSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(120),
  password: z.string().min(12).max(128),
  phone: z.string().min(7).max(20).optional(),
  tenantName: z.string().min(2).max(120).optional(),
  tenantSlug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  bootstrapSecret: z.string().min(8),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  tenantId: z.string().uuid().optional(),
  mfaCode: z.string().min(6).max(8).optional(),
  rememberMe: z.boolean().optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(10),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(8),
  password: z.string().min(12).max(128),
  confirmPassword: z.string().min(12).max(128),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const verifyTokenSchema = z.object({
  token: z.string().min(8),
  type: z.enum(['EMAIL', 'PHONE']).default('EMAIL'),
});

export type BootstrapInput = z.infer<typeof bootstrapSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const requiredKeys = [
  'PORT',
  'MONGODB_URI',
  'FRONTEND_URL',
  'JWT_SECRET',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'RAZORPAY_WEBHOOK_SECRET',
] as const;

export const env = {
  PORT: Number(process.env.PORT ?? '5001'),
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  MONGODB_URI: process.env.MONGODB_URI ?? '',
  FRONTEND_URL: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  JWT_SECRET: process.env.JWT_SECRET ?? 'shopphere-dev-secret-change-me',
  MAIN_ADMIN_EMAIL: process.env.MAIN_ADMIN_EMAIL ?? 'admin@shopphere.com',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID ?? '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET ?? '',
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET ?? '',
};

export function validateRequiredEnv(): void {
  for (const key of requiredKeys) {
    const value = process.env[key] ?? env[key as keyof typeof env];
    if (!value || String(value).trim() === '') {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
}

export function getEnvValue(key: keyof typeof env): string | number {
  return env[key];
}

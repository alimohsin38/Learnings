import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env';
import { Order } from '../models/Order';
import { AppError } from '../middleware/errorHandler';

const placeholderPattern = /^(your_|demo_|replace_|sample_|change_me_|test_)/i;

export function isRazorpayConfigured(): boolean {
  const keyId = (process.env.RAZORPAY_KEY_ID ?? env.RAZORPAY_KEY_ID ?? '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET ?? env.RAZORPAY_KEY_SECRET ?? '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET ?? env.RAZORPAY_WEBHOOK_SECRET ?? '').trim();

  const hasValues = keyId.length > 0 && keySecret.length > 0 && webhookSecret.length > 0;
  const hasPlaceholderTokens = [keyId, keySecret, webhookSecret].some((value) => placeholderPattern.test(value));

  return hasValues && !hasPlaceholderTokens;
}

function getRazorpayClient(): Razorpay {
  if (!isRazorpayConfigured()) {
    throw new AppError(400, 'Razorpay is not configured. Add valid credentials in backend/.env to enable checkout.');
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID ?? env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET ?? env.RAZORPAY_KEY_SECRET,
  });
}

export interface RazorpayOrderPayload {
  amount: number;
  currency: string;
  receipt: string;
}

export async function createRazorpayOrder({ amount, currency, receipt }: RazorpayOrderPayload): Promise<{ id: string; amount: number; currency: string }> {
  const razorpay = getRazorpayClient();
  const response = await razorpay.orders.create({
    amount,
    currency,
    receipt,
  });

  return {
    id: response.id,
    amount: Number(response.amount),
    currency: response.currency,
  };
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }: { orderId: string; paymentId: string; signature: string }): boolean {
  const secret = (process.env.RAZORPAY_KEY_SECRET ?? env.RAZORPAY_KEY_SECRET ?? '').trim();

  if (!secret || placeholderPattern.test(secret)) {
    return false;
  }

  const generatedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generatedSignature === signature;
}

export function verifyWebhookSignature(rawBody: Buffer, signature: string | undefined): boolean {
  if (!signature) {
    return false;
  }

  const secret = (process.env.RAZORPAY_WEBHOOK_SECRET ?? env.RAZORPAY_WEBHOOK_SECRET ?? '').trim();

  if (!secret || placeholderPattern.test(secret)) {
    return false;
  }

  const normalizedSignature = signature.trim();
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  const actual = Buffer.from(normalizedSignature, 'utf8');
  const expectedBuffer = Buffer.from(expected, 'utf8');

  if (actual.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(actual, expectedBuffer);
}

export async function updateOrderPaymentStatus({
  order,
  paymentId,
  status,
  razorpayOrderId,
}: {
  order: any;
  paymentId: string;
  status: 'paid' | 'failed';
  razorpayOrderId: string;
}): Promise<void> {
  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  order.razorpayPaymentId = paymentId;
  order.razorpayOrderId = razorpayOrderId;
  order.paymentStatus = status;
  order.paymentStatusUpdatedAt = new Date();
  order.orderStatus = status === 'paid' ? 'confirmed' : 'failed';

  await order.save();
}

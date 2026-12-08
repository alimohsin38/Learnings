import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '../config/env';
import { Order } from '../models/Order';
import { AppError } from '../middleware/errorHandler';
import { createPaymentOrderSchema, verifyPaymentSchema, webhookEventSchema } from '../validators/schemas';
import { createRazorpayOrder, isRazorpayConfigured, verifyRazorpaySignature, verifyWebhookSignature } from '../services/paymentService';

export async function createPaymentOrder(req: Request, res: Response): Promise<void> {
  const parsed = createPaymentOrderSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid payment payload');
  }

  if (!isRazorpayConfigured()) {
    throw new AppError(400, 'Razorpay is not configured in backend/.env. Add real API credentials to enable checkout.');
  }

  const order = await Order.findById(parsed.data.orderId);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (order.paymentStatus === 'paid') {
    throw new AppError(409, 'This order has already been paid');
  }

  const razorpayOrder = await createRazorpayOrder({
    amount: order.totalInPaise,
    currency: order.currency,
    receipt: order.orderNumber,
  });

  order.razorpayOrderId = razorpayOrder.id;
  order.paymentStatus = 'pending';
  await order.save();

  res.status(200).json({
    success: true,
    data: {
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: env.RAZORPAY_KEY_ID,
    },
  });
}

export async function verifyPayment(req: Request, res: Response): Promise<void> {
  const parsed = verifyPaymentSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid payment verification payload');
  }

  const { orderId, razorpayOrderId, razorpayPaymentId, signature } = parsed.data;

  if (!isRazorpayConfigured()) {
    throw new AppError(400, 'Razorpay is not configured in backend/.env. Add real API credentials to enable checkout.');
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  const isValidSignature = verifyRazorpaySignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature,
  });

  if (!isValidSignature) {
    order.paymentStatus = 'failed';
    order.orderStatus = 'failed';
    await order.save();
    throw new AppError(400, 'Razorpay signature verification failed');
  }

  if (order.paymentStatus === 'paid' && order.razorpayPaymentId === razorpayPaymentId) {
    res.status(200).json({
      success: true,
      data: { order, message: 'Payment already processed' },
    });
    return;
  }

  order.razorpayOrderId = razorpayOrderId;
  order.razorpayPaymentId = razorpayPaymentId;
  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  await order.save();

  res.status(200).json({
    success: true,
    data: order,
  });
}

export async function razorpayWebhook(req: Request, res: Response): Promise<void> {
  const incomingBody = req.body;
  const rawBuffer = Buffer.isBuffer(incomingBody)
    ? incomingBody
    : Buffer.from(typeof incomingBody === 'string' ? incomingBody : JSON.stringify(incomingBody ?? {}));

  const normalizedBuffer = (() => {
    const decoded = rawBuffer.toString('utf8');

    try {
      const parsed = JSON.parse(decoded);
      if (parsed && parsed.type === 'Buffer' && Array.isArray(parsed.data)) {
        return Buffer.from(parsed.data);
      }
    } catch {
      // no-op: keep the original raw bytes when the payload is already valid JSON
    }

    return rawBuffer;
  })();

  const signature = req.headers['x-razorpay-signature'];

  if (!signature || !verifyWebhookSignature(normalizedBuffer, Array.isArray(signature) ? signature[0] : signature)) {
    throw new AppError(400, 'Invalid Razorpay webhook signature');
  }

  const parsed = JSON.parse(normalizedBuffer.toString('utf8'));
  const payload = webhookEventSchema.safeParse(parsed);

  if (!payload.success) {
    throw new AppError(400, 'Invalid webhook payload');
  }

  const event = payload.data;
  const paymentEntity = event.payload.payment.entity;
  const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });

  if (!order) {
    res.status(200).json({ success: true, message: 'Webhook acknowledged without matching order' });
    return;
  }

  if (order.paymentStatus === 'paid' && order.razorpayPaymentId === paymentEntity.id) {
    res.status(200).json({ success: true, message: 'Duplicate webhook event ignored' });
    return;
  }

  if (paymentEntity.status === 'captured' || paymentEntity.status === 'authorized') {
    order.razorpayPaymentId = paymentEntity.id;
    order.paymentStatus = 'paid';
    order.orderStatus = 'confirmed';
  } else if (paymentEntity.status === 'failed' || paymentEntity.status === 'cancelled') {
    order.paymentStatus = 'failed';
    order.orderStatus = 'failed';
  }

  await order.save();

  res.status(200).json({ success: true, message: 'Webhook processed successfully' });
}

export function webhookHealth(_req: Request, res: Response): void {
  res.status(200).json({ success: true, message: 'Webhook route is active' });
}

import type { Request, Response } from 'express';
import { z } from 'zod';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import type { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { calculateOrderTotals } from '../services/orderService';
import { createOrderSchema, objectIdSchema } from '../validators/schemas';

const normalizeEmail = (email?: string) => email?.trim().toLowerCase() ?? '';
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function createOrder(req: Request, res: Response): Promise<void> {
  const parsed = createOrderSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid order payload');
  }

  const { customer, items } = parsed.data;
  const normalizedCustomer = {
    ...customer,
    email: normalizeEmail(customer.email),
  };

  const { subtotalInPaise, totalInPaise, items: orderItems } = await calculateOrderTotals({
    customer: normalizedCustomer,
    items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
  });

  const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

  const order = await Order.create({
    orderNumber,
    customer: normalizedCustomer,
    items: orderItems,
    subtotalInPaise,
    totalInPaise,
    currency: 'INR',
    paymentStatus: 'pending',
    orderStatus: 'pending',
  });

  res.status(201).json({
    success: true,
    data: order,
  });
}

export async function getOrders(_req: Request, res: Response): Promise<void> {
  const orders = await Order.find().sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    data: orders,
  });
}

export async function getAdminOrders(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const orders = await Order.find().sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    data: orders,
  });
}

export async function getCurrentUserOrders(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, 'Authentication required');
  }

  const normalizedEmail = normalizeEmail(req.user.email);
  const orders = await Order.find({
    'customer.email': {
      $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, 'i'),
    },
  }).sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    data: orders,
  });
}

export async function getOrderById(req: Request, res: Response): Promise<void> {
  const parsed = z.object({ id: objectIdSchema }).safeParse(req.params);

  if (!parsed.success) {
    throw new AppError(400, 'Invalid order ID');
  }

  const order = await Order.findById(parsed.data.id).lean();

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  res.status(200).json({
    success: true,
    data: order,
  });
}

export async function markOrderPaidIfNeeded(orderId: string, paymentId: string): Promise<void> {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (order.paymentStatus === 'paid' && order.razorpayPaymentId === paymentId) {
    return;
  }

  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  order.razorpayPaymentId = paymentId;
  await order.save();
}

export async function requestOrderReturn(req: Request, res: Response): Promise<void> {
  const parsed = z.object({
    id: objectIdSchema,
    reason: z.string().trim().min(3, 'Return reason must be at least 3 characters').max(500).optional(),
  }).safeParse({ id: req.params.id, reason: req.body?.reason ?? '' });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid return request');
  }

  const order = await Order.findById(parsed.data.id);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (order.paymentStatus !== 'paid') {
    throw new AppError(400, 'Only paid orders can be returned.');
  }

  order.returnStatus = 'requested';
  order.returnReason = parsed.data.reason ?? 'Customer requested a return';
  order.returnRequestedAt = new Date();
  await order.save();

  res.status(200).json({
    success: true,
    data: order,
  });
}

export async function updatePendingOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  const parsed = z.object({
    id: objectIdSchema,
    customer: z.object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').optional(),
      phone: z.string().trim().min(8, 'Phone number must be at least 8 characters').optional(),
      address: z.string().trim().min(8, 'Address must be at least 8 characters').optional(),
    }).optional(),
  }).safeParse({ id: req.params.id, customer: req.body?.customer });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid order update');
  }

  const order = await Order.findById(parsed.data.id);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (!req.user || normalizeEmail(order.customer.email) !== normalizeEmail(req.user.email)) {
    throw new AppError(403, 'You can only edit your own pending order');
  }

  if (order.orderStatus !== 'pending') {
    throw new AppError(400, 'This order is already in progress and can no longer be edited');
  }

  if (parsed.data.customer?.name) {
    order.customer.name = parsed.data.customer.name;
  }
  if (parsed.data.customer?.phone) {
    order.customer.phone = parsed.data.customer.phone;
  }
  if (parsed.data.customer?.address) {
    order.customer.address = parsed.data.customer.address;
  }

  await order.save();

  res.status(200).json({ success: true, data: order });
}

export async function deletePendingOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  const parsed = z.object({
    id: objectIdSchema,
  }).safeParse({ id: req.params.id });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid order deletion');
  }

  const order = await Order.findById(parsed.data.id);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (!req.user || normalizeEmail(order.customer.email) !== normalizeEmail(req.user.email)) {
    throw new AppError(403, 'You can only delete your own pending order');
  }

  if (order.orderStatus !== 'pending') {
    throw new AppError(400, 'This order is already in progress and cannot be deleted');
  }

  await Order.findByIdAndDelete(parsed.data.id);

  res.status(200).json({
    success: true,
    message: 'Order deleted successfully',
  });
}

export async function updateAdminOrder(req: Request, res: Response): Promise<void> {
  const parsed = z.object({
    id: objectIdSchema,
    customer: z.object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').optional(),
      email: z.string().trim().email('Valid email is required').optional(),
      phone: z.string().trim().min(8, 'Phone number must be at least 8 characters').optional(),
      address: z.string().trim().min(8, 'Address must be at least 8 characters').optional(),
    }).optional(),
    orderStatus: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'failed', 'returned']).optional(),
    paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
  }).safeParse({ id: req.params.id, customer: req.body?.customer, orderStatus: req.body?.orderStatus, paymentStatus: req.body?.paymentStatus });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid order update');
  }

  const order = await Order.findById(parsed.data.id);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (parsed.data.customer?.name) {
    order.customer.name = parsed.data.customer.name;
  }
  if (parsed.data.customer?.email) {
    order.customer.email = normalizeEmail(parsed.data.customer.email);
  }
  if (parsed.data.customer?.phone) {
    order.customer.phone = parsed.data.customer.phone;
  }
  if (parsed.data.customer?.address) {
    order.customer.address = parsed.data.customer.address;
  }
  if (parsed.data.orderStatus) {
    order.orderStatus = parsed.data.orderStatus;
  }
  if (parsed.data.paymentStatus) {
    order.paymentStatus = parsed.data.paymentStatus;
    order.paymentStatusUpdatedAt = new Date();
  }

  await order.save();

  res.status(200).json({ success: true, data: order });
}

export async function deleteAdminOrder(req: Request, res: Response): Promise<void> {
  const parsed = z.object({ id: objectIdSchema }).safeParse({ id: req.params.id });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid order deletion');
  }

  const order = await Order.findById(parsed.data.id);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  await Order.findByIdAndDelete(parsed.data.id);

  res.status(200).json({
    success: true,
    message: 'Order deleted successfully',
  });
}

export async function updateOrderStatus(req: Request, res: Response): Promise<void> {
  const parsed = z.object({
    id: objectIdSchema,
    orderStatus: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'failed', 'returned']),
  }).safeParse({ id: req.params.id, orderStatus: req.body?.orderStatus });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid order status update');
  }

  const order = await Order.findById(parsed.data.id);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  order.orderStatus = parsed.data.orderStatus;
  if (parsed.data.orderStatus === 'delivered') {
    order.returnStatus = 'not_requested';
  }

  await order.save();

  res.status(200).json({ success: true, data: order });
}

export async function resolveReturnRequest(req: Request, res: Response): Promise<void> {
  const parsed = z.object({
    id: objectIdSchema,
    decision: z.enum(['approved', 'rejected', 'completed']),
  }).safeParse({ id: req.params.id, decision: req.body?.decision });

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid return decision');
  }

  const order = await Order.findById(parsed.data.id);

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (parsed.data.decision === 'approved') {
    order.returnStatus = 'approved';
  } else if (parsed.data.decision === 'rejected') {
    order.returnStatus = 'rejected';
  } else {
    order.returnStatus = 'completed';
    order.orderStatus = 'returned';
    order.paymentStatus = 'refunded';
    order.paymentStatusUpdatedAt = new Date();
  }

  await order.save();

  res.status(200).json({ success: true, data: order });
}

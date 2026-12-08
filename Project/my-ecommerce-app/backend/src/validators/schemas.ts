import { z } from 'zod';

export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId');

export const productQuerySchema = z.object({
  id: objectIdSchema.optional(),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, 'Customer name is required'),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(8, 'Phone number is required'),
  address: z.string().trim().min(10, 'Shipping address is required'),
});

export const addOrderItemSchema = z.object({
  productId: objectIdSchema,
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
});

export const createOrderSchema = z.object({
  customer: customerSchema,
  items: z.array(addOrderItemSchema).min(1, 'At least one item is required'),
});

export const createPaymentOrderSchema = z.object({
  orderId: objectIdSchema,
});

export const verifyPaymentSchema = z.object({
  orderId: objectIdSchema,
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  signature: z.string().min(1),
});

export const webhookEventSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: z.object({
      entity: z.object({
        id: z.string(),
        order_id: z.string(),
        status: z.string(),
      }),
    }),
  }),
});

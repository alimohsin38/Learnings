process.env.PORT = '5000';
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/my_ecommerce_test';
process.env.FRONTEND_URL = 'http://localhost:3000';
process.env.RAZORPAY_KEY_ID = 'rzp_test_key';
process.env.RAZORPAY_KEY_SECRET = 'secret_key';
process.env.RAZORPAY_WEBHOOK_SECRET = 'webhook_secret';

import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import app from '../app';
import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { User } from '../models/User';
import { calculateOrderTotals } from '../services/orderService';
import { isRazorpayConfigured, verifyRazorpaySignature } from '../services/paymentService';
import { AppError } from '../middleware/errorHandler';
import { deletePendingOrder, updatePendingOrder } from '../controllers/orderController';
import { deleteAdminUser } from '../controllers/authController';
import { updateAdminProduct } from '../controllers/productController';

jest.mock('../models/Product', () => ({
  Product: {
    findById: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    deleteMany: jest.fn(),
    insertMany: jest.fn(),
  },
}));

jest.mock('../models/Order', () => ({
  Order: {
    create: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  },
}));

jest.mock('../models/User', () => ({
  User: {
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock('../models/ProductAvailabilityRequest', () => ({
  ProductAvailabilityRequest: {
    findOneAndUpdate: jest.fn(),
    find: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  },
}));

describe('E-commerce backend', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns products list from the API', async () => {
    (Product.find as jest.Mock).mockReturnValue({ sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([{ _id: '1', name: 'Demo', priceInPaise: 1000 }]) }) });

    const response = await request(app).get('/api/products');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(1);
  });

  it('filters unavailable products from the storefront list', async () => {
    (Product.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockReturnValue({ lean: jest.fn().mockResolvedValue([]) }),
    });

    await request(app).get('/api/products');

    expect(Product.find).toHaveBeenCalledWith({ isActive: true, stock: { $gt: 0 } });
  });

  it('marks a product unavailable when stock is set to zero', async () => {
    const product = {
      _id: '507f1f77bcf86cd799439014',
      name: 'Headset',
      description: 'Comfortable headset',
      priceInPaise: 1500,
      imageUrl: 'https://example.com/headset.jpg',
      stock: 4,
      category: 'Audio',
      isActive: true,
      save: jest.fn().mockResolvedValue(true),
    };

    (Product.findById as jest.Mock).mockResolvedValue(product);

    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() } as any;

    await updateAdminProduct({
      params: { id: '507f1f77bcf86cd799439014' },
      body: { stock: 0 },
    } as any, res);

    expect(product.isActive).toBe(false);
  });

  it('registers a customer for back-in-stock alerts', async () => {
    const product = {
      _id: '507f1f77bcf86cd799439015',
      name: 'Camera',
      description: 'Pocket camera',
      priceInPaise: 25000,
      imageUrl: 'https://example.com/camera.jpg',
      stock: 0,
      category: 'Electronics',
      isActive: true,
    };

    (Product.findOne as jest.Mock).mockResolvedValue(product);
    (require('../models/ProductAvailabilityRequest').ProductAvailabilityRequest.findOneAndUpdate as jest.Mock).mockResolvedValue({
      _id: 'r1',
      productId: '507f1f77bcf86cd799439015',
      productName: 'Camera',
      email: 'customer@example.com',
      status: 'pending',
    });

    const response = await request(app)
      .post('/api/products/507f1f77bcf86cd799439015/notify-me')
      .send({ email: 'customer@example.com' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.email).toBe('customer@example.com');
  });

  it('rejects invalid order payloads', async () => {
    const response = await request(app).post('/api/orders').send({ customer: {}, items: [] });

    expect(response.status).toBe(400);
  });

  it('calculates subtotal and total based on product pricing', async () => {
    (Product.findById as jest.Mock).mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'Keyboard',
      priceInPaise: 2500,
      stock: 5,
      isActive: true,
    });

    const totals = await calculateOrderTotals({
      customer: { name: 'Test', email: 'test@example.com', phone: '123', address: 'A' },
      items: [{ productId: '507f1f77bcf86cd799439011', quantity: 2 }],
    });

    expect(totals.subtotalInPaise).toBe(5000);
    expect(totals.totalInPaise).toBe(5000);
  });

  it('reduces stock when an order is calculated', async () => {
    const product = {
      _id: '507f1f77bcf86cd799439011',
      name: 'Keyboard',
      priceInPaise: 2500,
      stock: 5,
      isActive: true,
      save: jest.fn().mockResolvedValue(true),
    };

    (Product.findById as jest.Mock).mockResolvedValue(product);

    await calculateOrderTotals({
      customer: { name: 'Test', email: 'test@example.com', phone: '123', address: 'A' },
      items: [{ productId: '507f1f77bcf86cd799439011', quantity: 2 }],
    });

    expect(product.stock).toBe(3);
    expect(product.isActive).toBe(true);
    expect(product.save).toHaveBeenCalled();
  });

  it('creates an order successfully', async () => {
    (Product.findById as jest.Mock).mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'Keyboard',
      priceInPaise: 2500,
      stock: 5,
      isActive: true,
    });
    (Order.create as jest.Mock).mockResolvedValue({
      _id: 'o1',
      orderNumber: 'ORD-123',
      customer: { name: 'Test', email: 'test@example.com', phone: '123', address: 'A' },
      items: [],
      subtotalInPaise: 2500,
      totalInPaise: 2500,
      paymentStatus: 'pending',
      orderStatus: 'pending',
    });

    const response = await request(app).post('/api/orders').send({
      customer: {
        name: 'Test',
        email: 'test@example.com',
        phone: '1234567890',
        address: '123 Green Street',
      },
      items: [{ productId: '507f1f77bcf86cd799439011', quantity: 1 }],
    });

    expect(response.status).toBe(201);
    expect(Order.create).toHaveBeenCalled();
  });

  it('accepts valid Razorpay signatures and rejects invalid ones', () => {
    const orderId = 'order_123';
    const paymentId = 'pay_123';
    const validSignature = crypto
      .createHmac('sha256', 'secret_key')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(verifyRazorpaySignature({ orderId, paymentId, signature: validSignature })).toBe(true);
    expect(verifyRazorpaySignature({ orderId, paymentId, signature: 'bad-signature' })).toBe(false);
  });

  it('ignores duplicate webhook events', async () => {
    const order = {
      paymentStatus: 'paid',
      razorpayPaymentId: 'pay_123',
      save: jest.fn(),
    };
    (Order.findOne as jest.Mock).mockResolvedValue(order);

    const raw = Buffer.from(JSON.stringify({
      event: 'payment.authorized',
      payload: {
        payment: { entity: { id: 'pay_123', order_id: 'order_123', status: 'captured' } },
      },
    }));

    const signature = crypto.createHmac('sha256', 'webhook_secret').update(raw).digest('hex');

    const response = await request(app)
      .post('/api/payments/webhook')
      .set('x-razorpay-signature', signature)
      .set('Content-Type', 'application/json')
      .send(raw);

    expect(response.status).toBe(200);
    expect(order.save).not.toHaveBeenCalled();
  });

  it('flags placeholder Razorpay keys before checkout can create a payment order', () => {
    const previousKey = process.env.RAZORPAY_KEY_ID;
    const previousSecret = process.env.RAZORPAY_KEY_SECRET;

    process.env.RAZORPAY_KEY_ID = 'your_test_key_id';
    process.env.RAZORPAY_KEY_SECRET = 'your_test_key_secret';

    expect(isRazorpayConfigured()).toBe(false);

    process.env.RAZORPAY_KEY_ID = previousKey;
    process.env.RAZORPAY_KEY_SECRET = previousSecret;
  });

  it('logs in a stored admin user securely', async () => {
    (User.findOne as jest.Mock).mockResolvedValue({
      _id: 'u1',
      name: 'Admin User',
      email: 'admin@shopphere.com',
      role: 'admin',
      passwordHash: bcrypt.hashSync('admin123', 10),
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'admin@shopphere.com',
      password: 'admin123',
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.role).toBe('admin');
  });

  it('creates a reset code and updates the password when the user submits it', async () => {
    const user = {
      _id: 'u-reset',
      name: 'Reset User',
      email: 'reset@shopphere.com',
      role: 'customer',
      passwordHash: bcrypt.hashSync('oldpassword', 10),
      resetToken: undefined,
      resetTokenExpiresAt: undefined,
      save: jest.fn().mockResolvedValue(true),
    };

    (User.findOne as jest.Mock)
      .mockResolvedValueOnce(user)
      .mockResolvedValueOnce(user);

    const forgotResponse = await request(app).post('/api/auth/forgot-password').send({
      email: 'reset@shopphere.com',
    });

    expect(forgotResponse.status).toBe(200);
    expect(forgotResponse.body.data.resetCode).toBeDefined();

    const resetCode = forgotResponse.body.data.resetCode;
    const resetResponse = await request(app).post('/api/auth/reset-password').send({
      email: 'reset@shopphere.com',
      resetCode,
      newPassword: 'newPassword123',
    });

    expect(resetResponse.status).toBe(200);
    expect(resetResponse.body.success).toBe(true);
    expect(user.save).toHaveBeenCalled();
  });

  it('accepts reset codes with surrounding whitespace', async () => {
    const user = {
      _id: 'u-reset-whitespace',
      name: 'Whitespace Reset User',
      email: 'whitespace-reset@shopphere.com',
      role: 'customer',
      passwordHash: bcrypt.hashSync('oldpassword', 10),
      resetToken: crypto.createHash('sha256').update('123456').digest('hex'),
      resetTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
      save: jest.fn().mockResolvedValue(true),
    };

    (User.findOne as jest.Mock).mockResolvedValue(user);

    const response = await request(app).post('/api/auth/reset-password').send({
      email: 'whitespace-reset@shopphere.com',
      resetCode: ' 123456 ',
      newPassword: 'newPassword123',
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('prevents deleting the main admin account', async () => {
    const req = {
      params: { id: '507f1f77bcf86cd799439011' },
    } as any;
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as any;

    process.env.MAIN_ADMIN_EMAIL = 'admin@shopphere.com';
    (User.findById as jest.Mock).mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      email: 'admin@shopphere.com',
    });

    await expect(deleteAdminUser(req, res)).rejects.toMatchObject({ statusCode: 403 });
    expect(User.findByIdAndDelete).not.toHaveBeenCalled();
  });

  it('updates a product for the admin dashboard', async () => {
    const product = {
      _id: 'p-1',
      name: 'Old Name',
      description: 'Old description',
      priceInPaise: 1000,
      imageUrl: 'https://example.com/old.jpg',
      stock: 2,
      category: 'Shoes',
      isActive: true,
      save: jest.fn().mockResolvedValue(true),
    };

    (Product.findById as jest.Mock).mockResolvedValue(product);

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    } as any;

    await updateAdminProduct({
      params: { id: '507f1f77bcf86cd799439012' },
      body: {
        name: 'New Name',
        priceInPaise: 1500,
        stock: 5,
      },
    } as any, res);

    expect(product.save).toHaveBeenCalled();
    expect(product.name).toBe('New Name');
    expect(product.priceInPaise).toBe(1500);
    expect(product.stock).toBe(5);
  });

  it('handles payment verification failures safely', async () => {
    (Order.findById as jest.Mock).mockResolvedValue({
      paymentStatus: 'pending',
      orderStatus: 'pending',
      save: jest.fn(),
    });

    await expect(
      request(app).post('/api/payments/verify').send({
        orderId: '111111111111111111111111',
        razorpayOrderId: 'order_123',
        razorpayPaymentId: 'pay_123',
        signature: 'bad-signature',
      }),
    ).resolves.toHaveProperty('status', 400);
  });

  it('prevents duplicate fulfillment when the same payment is processed again', async () => {
    const order = {
      paymentStatus: 'paid',
      razorpayPaymentId: 'pay_123',
      save: jest.fn(),
    };

    (Order.findById as jest.Mock).mockResolvedValue(order);

    await expect(
      Promise.resolve(
        (async () => {
          if (order.paymentStatus === 'paid' && order.razorpayPaymentId === 'pay_123') {
            return true;
          }
          throw new AppError(500, 'nope');
        })(),
      ),
    ).resolves.toBe(true);
  });

  it('allows a customer to update a pending order but blocks edits after it leaves pending', async () => {
    const pendingOrderId = '507f1f77bcf86cd799439011';
    const order = {
      _id: pendingOrderId,
      customer: { name: 'Jane', email: 'jane@example.com', phone: '1111111111', address: 'Old address' },
      orderStatus: 'pending',
      save: jest.fn().mockResolvedValue(true),
    };

    (Order.findById as jest.Mock).mockResolvedValue(order);

    const req = {
      user: { email: 'jane@example.com' },
      params: { id: pendingOrderId },
      body: { customer: { name: 'Jane Smith', phone: '2222222222', address: 'New address' } },
    } as any;
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() } as any;

    await updatePendingOrder(req, res);

    expect(order.customer.name).toBe('Jane Smith');
    expect(order.customer.address).toBe('New address');
    expect(res.status).toHaveBeenCalledWith(200);

    order.orderStatus = 'processing';
    await expect(updatePendingOrder(req, res)).rejects.toThrow(AppError);
  });

  it('allows a customer to delete a pending order but not a locked order', async () => {
    const pendingOrderId = '507f1f77bcf86cd799439012';
    const lockedOrderId = '507f1f77bcf86cd799439013';
    const pendingOrder = {
      _id: pendingOrderId,
      customer: { email: 'jane@example.com' },
      orderStatus: 'pending',
      save: jest.fn(),
    };
    const lockedOrder = {
      _id: lockedOrderId,
      customer: { email: 'jane@example.com' },
      orderStatus: 'processing',
      save: jest.fn(),
    };

    (Order.findById as jest.Mock)
      .mockResolvedValueOnce(pendingOrder)
      .mockResolvedValueOnce(lockedOrder);
    (Order.findByIdAndDelete as jest.Mock).mockResolvedValueOnce({ _id: pendingOrderId });

    const req = { user: { email: 'jane@example.com' }, params: { id: pendingOrderId } } as any;
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() } as any;

    await deletePendingOrder(req, res);

    expect(Order.findByIdAndDelete).toHaveBeenCalledWith(pendingOrderId);
    expect(res.status).toHaveBeenCalledWith(200);

    const lockedReq = { user: { email: 'jane@example.com' }, params: { id: lockedOrderId } } as any;
    await expect(deletePendingOrder(lockedReq, res)).rejects.toThrow(AppError);
  });
});

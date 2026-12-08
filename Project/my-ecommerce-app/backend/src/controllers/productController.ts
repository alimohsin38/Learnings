import type { Request, Response } from 'express';
import { z } from 'zod';
import { Product } from '../models/Product';
import { ProductAvailabilityRequest } from '../models/ProductAvailabilityRequest';
import { AppError } from '../middleware/errorHandler';
import { objectIdSchema } from '../validators/schemas';
import { sendProductRestockEmail } from '../services/emailService';

const productPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters'),
  description: z.string().trim().min(3, 'Description must be at least 3 characters'),
  priceInPaise: z.coerce.number().int().min(1, 'Price must be greater than zero'),
  imageUrl: z.string().trim().url('Valid image URL is required'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative').default(0),
  category: z.string().trim().min(2, 'Category is required'),
  isActive: z.boolean().optional(),
});

const storefrontProductFilter = { isActive: true, stock: { $gt: 0 } };

async function resolveDocument(query: any): Promise<any> {
  if (!query) {
    return null;
  }

  if (typeof query.lean === 'function') {
    return query.lean();
  }

  return query;
}

async function notifyProductSubscribers(productId: string, productName: string): Promise<void> {
  const pendingRequests = await ProductAvailabilityRequest.find({
    productId,
    status: 'pending',
  }).lean();

  if (!pendingRequests.length) {
    return;
  }

  for (const request of pendingRequests) {
    const email = typeof request.email === 'string' ? request.email : '';
    if (!email) continue;

    try {
      await sendProductRestockEmail({
        to: email,
        name: request.productName || 'there',
        productName,
      });

      await ProductAvailabilityRequest.findByIdAndUpdate(request._id, {
        status: 'notified',
        notifiedAt: new Date(),
      });
    } catch (error) {
      console.warn('Could not notify customer about product restock:', error);
    }
  }
}

export async function getProducts(_req: Request, res: Response): Promise<void> {
  const products = await Product.find(storefrontProductFilter).sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    data: products,
  });
}

export async function getAdminProducts(_req: Request, res: Response): Promise<void> {
  const products = await Product.find({}).sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    data: products,
  });
}

export async function getProductById(req: Request, res: Response): Promise<void> {
  const parsed = z.object({ id: objectIdSchema }).safeParse(req.params);

  if (!parsed.success) {
    throw new AppError(400, 'Invalid product ID');
  }

  const product = await resolveDocument(await Product.findOne({ _id: parsed.data.id, isActive: true }));

  if (!product) {
    throw new AppError(404, 'Product not found');
  }

  res.status(200).json({
    success: true,
    data: product,
  });
}

export async function requestProductAvailabilityNotification(req: Request, res: Response): Promise<void> {
  const parsedParams = z.object({ id: objectIdSchema }).safeParse(req.params);
  if (!parsedParams.success) {
    throw new AppError(400, 'Invalid product ID');
  }

  const parsedBody = z.object({ email: z.string().trim().email('Valid email is required') }).safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(400, parsedBody.error.issues[0]?.message ?? 'Valid email is required');
  }

  const product = await resolveDocument(await Product.findOne({ _id: parsedParams.data.id, isActive: true }));
  if (!product) {
    throw new AppError(404, 'Product not found');
  }

  if (product.stock > 0) {
    throw new AppError(400, 'This product is already available in stock');
  }

  const email = parsedBody.data.email.toLowerCase();
  const request = await ProductAvailabilityRequest.findOneAndUpdate(
    { productId: parsedParams.data.id, email },
    {
      productId: parsedParams.data.id,
      productName: product.name,
      email,
      status: 'pending',
      requestedAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  res.status(201).json({
    success: true,
    data: {
      _id: request?._id,
      productId: product._id,
      productName: product.name,
      email,
      status: request?.status ?? 'pending',
    },
  });
}

export async function createAdminProduct(req: Request, res: Response): Promise<void> {
  const parsed = productPayloadSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new AppError(400, parsed.error.issues[0]?.message ?? 'Invalid product payload');
  }

  const nextIsActive = parsed.data.isActive ?? parsed.data.stock > 0;

  const product = await Product.create({
    name: parsed.data.name,
    description: parsed.data.description,
    priceInPaise: parsed.data.priceInPaise,
    imageUrl: parsed.data.imageUrl,
    stock: parsed.data.stock,
    category: parsed.data.category,
    isActive: nextIsActive,
  });

  res.status(201).json({
    success: true,
    data: product,
  });
}

export async function updateAdminProduct(req: Request, res: Response): Promise<void> {
  const parsedParams = z.object({ id: objectIdSchema }).safeParse(req.params);
  if (!parsedParams.success) {
    throw new AppError(400, 'Invalid product ID');
  }

  const parsedBody = productPayloadSchema.partial().safeParse(req.body);
  if (!parsedBody.success) {
    throw new AppError(400, parsedBody.error.issues[0]?.message ?? 'Invalid product update');
  }

  const product = await Product.findById(parsedParams.data.id);
  if (!product) {
    throw new AppError(404, 'Product not found');
  }

  const previousStock = product.stock;
  const nextStock = parsedBody.data.stock ?? product.stock;
  const nextIsActive = parsedBody.data.isActive ?? (nextStock > 0 ? product.isActive : false);

  Object.assign(product, {
    ...(parsedBody.data.name ? { name: parsedBody.data.name } : {}),
    ...(parsedBody.data.description ? { description: parsedBody.data.description } : {}),
    ...(parsedBody.data.priceInPaise !== undefined ? { priceInPaise: parsedBody.data.priceInPaise } : {}),
    ...(parsedBody.data.imageUrl ? { imageUrl: parsedBody.data.imageUrl } : {}),
    stock: nextStock,
    ...(parsedBody.data.category ? { category: parsedBody.data.category } : {}),
    isActive: nextStock <= 0 ? false : nextIsActive,
  });

  await product.save();

  if (previousStock <= 0 && nextStock > 0) {
    await notifyProductSubscribers(product._id.toString(), product.name);
  }

  res.status(200).json({
    success: true,
    data: product,
  });
}

export async function deleteAdminProduct(req: Request, res: Response): Promise<void> {
  const parsed = z.object({ id: objectIdSchema }).safeParse(req.params);

  if (!parsed.success) {
    throw new AppError(400, 'Invalid product ID');
  }

  const product = await Product.findById(parsed.data.id);

  if (!product) {
    throw new AppError(404, 'Product not found');
  }

  product.isActive = false;
  product.stock = 0;
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
}

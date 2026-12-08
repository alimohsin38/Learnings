import mongoose from 'mongoose';
import { Product } from '../models/Product';
import type { IOrderItem } from '../models/Order';
import { AppError } from '../middleware/errorHandler';

export interface CreateOrderPayload {
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  items: Array<{ productId: string; quantity: number }>;
}

export interface OrderCalculationResult {
  items: IOrderItem[];
  subtotalInPaise: number;
  totalInPaise: number;
}

export async function calculateOrderTotals({ items }: CreateOrderPayload): Promise<OrderCalculationResult> {
  const itemsWithDetails: IOrderItem[] = [];
  let subtotalInPaise = 0;

  for (const item of items) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) {
      throw new AppError(400, `Invalid product ID: ${item.productId}`);
    }

    const product = await Product.findById(item.productId);

    if (!product) {
      throw new AppError(404, `Product not found for ID: ${item.productId}`);
    }

    if (!product.isActive || product.stock <= 0) {
      throw new AppError(400, `Product is unavailable: ${product.name}`);
    }

    if (product.stock < item.quantity) {
      throw new AppError(400, `Insufficient stock for ${product.name}. Available: ${product.stock}`);
    }

    const updatedStock = product.stock - item.quantity;
    product.stock = updatedStock;
    product.isActive = updatedStock > 0;

    if (typeof product.save === 'function') {
      await product.save();
    }

    const lineTotal = product.priceInPaise * item.quantity;
    subtotalInPaise += lineTotal;

    const productObjectId = new mongoose.Types.ObjectId(String(product._id));

    itemsWithDetails.push({
      productId: productObjectId,
      productName: product.name,
      quantity: item.quantity,
      unitPriceInPaise: product.priceInPaise,
    });
  }

  return {
    items: itemsWithDetails,
    subtotalInPaise,
    totalInPaise: subtotalInPaise,
  };
}

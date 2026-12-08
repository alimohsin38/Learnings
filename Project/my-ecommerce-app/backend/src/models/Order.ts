import mongoose, { Schema, Model, Document } from 'mongoose';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'failed' | 'returned';
export type ReturnStatus = 'not_requested' | 'requested' | 'approved' | 'rejected' | 'completed';

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  productName: string;
  quantity: number;
  unitPriceInPaise: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  items: IOrderItem[];
  subtotalInPaise: number;
  totalInPaise: number;
  currency: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentStatus: PaymentStatus;
  paymentStatusUpdatedAt?: Date;
  orderStatus: OrderStatus;
  returnStatus: ReturnStatus;
  returnReason?: string;
  returnRequestedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPriceInPaise: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
    },
    items: { type: [OrderItemSchema], required: true, default: [] },
    subtotalInPaise: { type: Number, required: true, min: 0 },
    totalInPaise: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'INR' },
    razorpayOrderId: { type: String, sparse: true, unique: true },
    razorpayPaymentId: { type: String, sparse: true, unique: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentStatusUpdatedAt: { type: Date, default: null },
    orderStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'failed', 'returned'],
      default: 'pending',
    },
    returnStatus: {
      type: String,
      enum: ['not_requested', 'requested', 'approved', 'rejected', 'completed'],
      default: 'not_requested',
    },
    returnReason: { type: String, default: '' },
    returnRequestedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

OrderSchema.index({ createdAt: -1 });

export const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

import mongoose, { Schema, type Model, type Document } from 'mongoose';

export interface IProductAvailabilityRequest extends Document {
  productId: mongoose.Types.ObjectId;
  productName: string;
  email: string;
  status: 'pending' | 'notified';
  requestedAt: Date;
  notifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProductAvailabilityRequestSchema = new Schema<IProductAvailabilityRequest>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'notified'],
      default: 'pending',
      required: true,
    },
    requestedAt: { type: Date, default: Date.now },
    notifiedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

ProductAvailabilityRequestSchema.index({ productId: 1, email: 1 }, { unique: true });

export const ProductAvailabilityRequest: Model<IProductAvailabilityRequest> =
  mongoose.models.ProductAvailabilityRequest ||
  mongoose.model<IProductAvailabilityRequest>('ProductAvailabilityRequest', ProductAvailabilityRequestSchema);

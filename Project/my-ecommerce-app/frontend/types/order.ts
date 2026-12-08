export type CustomerDetails = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export type OrderItem = {
  productId: string;
  productName: string;
  quantity: number;
  unitPriceInPaise: number;
};

export type Order = {
  _id: string;
  orderNumber: string;
  customer: CustomerDetails;
  items: OrderItem[];
  subtotalInPaise: number;
  totalInPaise: number;
  currency: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentStatusUpdatedAt?: string;
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'failed' | 'returned';
  returnStatus?: 'not_requested' | 'requested' | 'approved' | 'rejected' | 'completed';
  returnReason?: string;
  returnRequestedAt?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt?: string;
  updatedAt?: string;
};

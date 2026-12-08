export type Product = {
  _id: string;
  name: string;
  description: string;
  priceInPaise: number;
  imageUrl: string;
  stock: number;
  category: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CartItem = Product & {
  quantity: number;
};

'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/types/product';
import { useCart } from '@/hooks/useCart';
import { QuantitySelector } from '@/components/QuantitySelector';

const formatPrice = (amountInPaise: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);
};

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/products/${product._id}`} className="block">
        <img src={product.imageUrl} alt={product.name} className="h-56 w-full object-cover" />
      </Link>
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-sky-600">{product.category}</p>
            <Link href={`/products/${product._id}`} className="mt-2 block text-lg font-semibold text-slate-900">
              {product.name}
            </Link>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{product.stock} in stock</span>
        </div>

        <p className="line-clamp-2 text-sm text-slate-600">{product.description}</p>

        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-slate-900">{formatPrice(product.priceInPaise)}</span>
        </div>

        <div className="flex justify-center">
          <QuantitySelector
            quantity={quantity}
            min={1}
            max={product.stock || 1}
            buttonLabel="Add to cart"
            onChange={setQuantity}
            onAdd={() => addToCart(product, quantity)}
            compact
            className="w-full justify-center"
          />
        </div>
      </div>
    </article>
  );
}

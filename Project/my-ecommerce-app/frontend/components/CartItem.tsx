'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem as CartItemType } from '@/types/product';
import { useCart } from '@/hooks/useCart';

const formatPrice = (amountInPaise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);

export function CartItem({ item }: { item: CartItemType }) {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <img src={item.imageUrl} alt={item.name} className="h-20 w-20 rounded-xl object-cover" />
        <div>
          <h3 className="font-semibold text-slate-900">{item.name}</h3>
          <p className="text-sm text-slate-500">{formatPrice(item.priceInPaise)}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-2 py-1">
          <button type="button" onClick={() => updateQuantity(item._id, item.quantity - 1)} className="rounded-full p-1 hover:bg-slate-200">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-6 text-center text-sm font-medium text-slate-700">{item.quantity}</span>
          <button type="button" onClick={() => updateQuantity(item._id, item.quantity + 1)} className="rounded-full p-1 hover:bg-slate-200">
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="text-right">
          <div className="font-semibold text-slate-900">{formatPrice(item.priceInPaise * item.quantity)}</div>
          <button type="button" onClick={() => removeFromCart(item._id)} className="mt-1 inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-800">
            <Trash2 className="h-4 w-4" />
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

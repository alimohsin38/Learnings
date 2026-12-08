import type { CartItem } from '@/types/product';

const formatPrice = (amountInPaise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);

export function OrderSummary({ items }: { items: CartItem[] }) {
  const subtotal = items.reduce((sum, item) => sum + item.priceInPaise * item.quantity, 0);
  const total = subtotal;

  return (
    <aside className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="mb-4 text-lg font-semibold text-slate-900">Order summary</h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="flex items-center justify-between gap-3 text-sm text-slate-600">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatPrice(item.priceInPaise * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-700">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-base font-semibold text-slate-900">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>
    </aside>
  );
}

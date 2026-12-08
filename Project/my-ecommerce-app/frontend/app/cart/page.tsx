'use client';

import Link from 'next/link';
import { CartItem } from '@/components/CartItem';
import { useCart } from '@/hooks/useCart';
import { useLanguage } from '@/lib/language';

const formatPrice = (amountInPaise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);

export default function CartPage() {
  const { cart, subtotal } = useCart();
  const { t } = useLanguage();

  if (!cart.length) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h1 className="text-3xl font-bold text-slate-900">{t('yourCartEmpty')}</h1>
          <p className="mt-2 text-slate-600">{t('addFewFavorites')}</p>
          <Link href="/" className="mt-5 inline-block rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white">
            {t('browseProducts')}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">{t('review')}</p>
          <h1 className="text-3xl font-bold text-slate-900">{t('shoppingCart')}</h1>
        </div>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-sm font-medium text-slate-700">{cart.length} items</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          {cart.map((item) => (
            <CartItem key={item._id} item={item} />
          ))}
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">{t('summary')}</h2>
          <div className="mt-5 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>{t('subtotal')}</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-base font-semibold text-slate-900">
              <span>{t('total')}</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          </div>
          <Link href="/checkout" className="mt-6 inline-flex w-full justify-center rounded-full bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-700">
            {t('proceedToCheckout')}
          </Link>
        </aside>
      </div>
    </main>
  );
}

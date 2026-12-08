'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '@/hooks/useCart';
import { getProductById, requestProductAvailabilityNotification } from '@/lib/api';
import type { Product } from '@/types/product';
import { ErrorMessage } from '@/components/ErrorMessage';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { QuantitySelector } from '@/components/QuantitySelector';
import { useLanguage } from '@/lib/language';

const formatPrice = (amountInPaise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useLanguage();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [notifyError, setNotifyError] = useState('');
  const [notifySuccess, setNotifySuccess] = useState('');
  const [submittingNotifyRequest, setSubmittingNotifyRequest] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    async function resolveProduct() {
      try {
        const resolved = await params;
        const result = await getProductById(resolved.id);
        setProduct(result);
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : t('loadingProductError'));
      } finally {
        setLoading(false);
      }
    }

    void resolveProduct();
  }, [params, t]);

  const handleNotifyMe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!product || !email.trim()) {
      setNotifyError(t('invalidEmail'));
      return;
    }

    setSubmittingNotifyRequest(true);
    setNotifyError('');
    setNotifySuccess('');

    try {
      await requestProductAvailabilityNotification(product._id, email.trim());
      setNotifySuccess(t('productWillBeNotified'));
      setEmail('');
    } catch (notifyErrorObject) {
      setNotifyError(notifyErrorObject instanceof Error ? notifyErrorObject.message : t('unableToRegister'));
    } finally {
      setSubmittingNotifyRequest(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label={t('loadingProductDetails')} />;
  }

  if (error || !product) {
    return <div className="mx-auto max-w-4xl px-4 py-10"><ErrorMessage message={error || t('loadingProductError')} /></div>;
  }

  const isOutOfStock = product.stock <= 0 || !product.isActive;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/" className="mb-6 inline-block text-sm font-medium text-sky-600 hover:text-sky-700">
        ← {t('backToProducts')}
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="group overflow-hidden rounded-2xl">
            <img src={product.imageUrl} alt={product.name} className="h-[480px] w-full rounded-2xl object-cover transition duration-300 ease-out group-hover:scale-110 group-hover:cursor-zoom-in" />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">{product.category}</p>
          <h1 className="mt-3 text-4xl font-bold text-slate-900">{product.name}</h1>
          <p className="mt-4 text-3xl font-bold text-slate-900">{formatPrice(product.priceInPaise)}</p>
          <p className="mt-5 text-base leading-7 text-slate-600">{product.description}</p>

          <div className="mt-6 flex items-center gap-3 text-sm text-slate-600">
            <span className={`rounded-full px-2 py-1 font-medium ${isOutOfStock ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
              {isOutOfStock ? t('outOfStock') : `${product.stock} ${t('inStock')}`}
            </span>
            <span>{product.isActive ? t('available') : t('unavailable')}</span>
          </div>

          {isOutOfStock ? (
            <form onSubmit={handleNotifyMe} className="mt-8 space-y-3">
              <label htmlFor="notify-email" className="block text-sm font-medium text-slate-700">{t('emailForStockAlerts')}</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="notify-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-slate-300 px-4 py-3 text-slate-800 outline-none ring-0 transition focus:border-sky-500"
                />
                <button
                  type="submit"
                  disabled={submittingNotifyRequest}
                  className="rounded-full bg-amber-500 px-5 py-3 font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submittingNotifyRequest ? t('saving') : t('notifyMe')}
                </button>
              </div>
              {notifyError ? <p className="text-sm text-rose-600">{notifyError}</p> : null}
              {notifySuccess ? <p className="text-sm text-emerald-600">{notifySuccess}</p> : null}
            </form>
          ) : (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <QuantitySelector
                  quantity={quantity}
                  min={1}
                  max={product.stock || 1}
                  buttonLabel={t('cart')}
                  onChange={setQuantity}
                  onAdd={() => addToCart(product, quantity)}
                  className="w-full sm:w-auto"
                  buttonClassName="sm:shrink-0"
                />
              </div>
              <Link href="/cart" className="flex-1 rounded-full border border-slate-300 px-5 py-3 text-center font-medium text-slate-700 hover:bg-slate-100">
                {t('viewCart')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

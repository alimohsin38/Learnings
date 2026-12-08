'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getOrderById, getProducts } from '@/lib/api';
import type { Order } from '@/types/order';
import { ErrorMessage } from '@/components/ErrorMessage';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useLanguage } from '@/lib/language';

const formatPrice = (amountInPaise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountInPaise / 100);

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: 'Pending review',
    confirmed: 'Confirmed',
    processing: 'In progress',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    failed: 'Failed',
    returned: 'Returned',
  };

  return labels[status] ?? status;
};

const formatDateTime = (value?: string) => {
  if (!value) return 'Not available';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(parsed);
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useLanguage();
  const [order, setOrder] = useState<Order | null>(null);
  const [catalog, setCatalog] = useState<Record<string, { imageUrl?: string; name?: string }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchOrder() {
      try {
        const resolved = await params;
        const [result, products] = await Promise.all([getOrderById(resolved.id), getProducts()]);
        setOrder(result);
        setCatalog(Object.fromEntries((products ?? []).map((product: any) => [product._id, { imageUrl: product.imageUrl, name: product.name }])));
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : 'Unable to load order');
      } finally {
        setLoading(false);
      }
    }

    void fetchOrder();
  }, [params]);

  if (loading) {
    return <LoadingSpinner label={t('loadingOrderDetails')} />;
  }

  if (error || !order) {
    return <div className="mx-auto max-w-4xl px-4 py-10"><ErrorMessage message={error || t('orderNotFound')} /></div>;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/" className="mb-6 inline-block text-sm font-medium text-sky-600 hover:text-sky-700">
        ← {t('backToStorefront')}
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">{t('order')}</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">{order.orderNumber}</h1>
            <p className="mt-2 text-sm text-slate-500">{t('orderedOn')} {formatDateTime(order.createdAt)}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">{getStatusLabel(order.orderStatus)}</span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{t('customer')}</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p>{order.customer.name}</p>
              <p>{order.customer.email}</p>
              <p>{order.customer.phone}</p>
              <p>{order.customer.address}</p>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">{t('payment')}</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p>{t('orderStatus')}: {getStatusLabel(order.orderStatus)}</p>
              <p>{t('paymentStatus')}: {order.paymentStatus}</p>
              <p>{t('placedOn')}: {formatDateTime(order.createdAt)}</p>
              <p>{t('lastUpdated')}: {formatDateTime(order.updatedAt)}</p>
              <p>{t('razorpayOrder')}: {order.razorpayOrderId ?? 'N/A'}</p>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">{t('items')}</h2>
          <div className="mt-4 space-y-3">
            {order.items.map((item) => {
              const productMeta = catalog[item.productId];
              return (
                <div key={`${item.productId}-${item.quantity}`} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <img src={productMeta?.imageUrl ?? '/shopphere-icon.svg'} alt={item.productName} className="h-20 w-20 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{productMeta?.name ?? item.productName}</p>
                    <p className="text-slate-500">ID: {item.productId}</p>
                    <p className="text-slate-500">Qty {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-slate-800">{formatPrice(item.unitPriceInPaise * item.quantity)}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5 text-base font-semibold text-slate-900">
          <span>{t('total')}</span>
          <span>{formatPrice(order.totalInPaise)}</span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/orders/${order._id}/return`} className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100">
            {t('requestReturn')}
          </Link>
          <Link href="/" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
            {t('continueShopping')}
          </Link>
        </div>
      </div>
    </main>
  );
}

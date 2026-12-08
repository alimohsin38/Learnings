'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getOrderById, requestOrderReturn } from '@/lib/api';
import type { Order } from '@/types/order';

function ReturnPageContent() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [reason, setReason] = useState('The item arrived damaged or did not match my expectation.');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrder() {
      try {
        const result = await getOrderById(String(params.id));
        setOrder(result);
      } catch {
        setError('Order not found.');
      } finally {
        setLoading(false);
      }
    }

    void loadOrder();
  }, [params.id]);

  const submitReturn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await requestOrderReturn(String(params.id), reason);
      router.push(`/orders/${params.id}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit the return request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <main className="mx-auto max-w-3xl px-4 py-10 text-slate-700">Loading order...</main>;
  }

  if (!order) {
    return <main className="mx-auto max-w-3xl px-4 py-10"><p className="text-red-600">{error || 'Order not found'}</p></main>;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href={`/orders/${order._id}`} className="mb-6 inline-block text-sm font-medium text-sky-600 hover:text-sky-700">← Back to order</Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">Returns</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Request a return</h1>
        <p className="mt-2 text-slate-600">Order: <span className="font-semibold">{order.orderNumber}</span></p>

        <form onSubmit={submitReturn} className="mt-6 space-y-5">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-slate-700">Why are you returning this order? *</span>
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="min-h-28 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-slate-500 focus:outline-none"
            />
          </label>

          {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

          <button type="submit" disabled={submitting} className="w-full rounded-full bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400">
            {submitting ? 'Submitting return...' : 'Submit return request'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function ReturnPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-10 text-slate-700">Loading return form...</main>}>
      <ReturnPageContent />
    </Suspense>
  );
}

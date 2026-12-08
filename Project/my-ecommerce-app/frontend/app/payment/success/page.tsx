'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/language';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const orderId = searchParams.get('orderId') ?? 'unknown';

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="mt-5 text-3xl font-bold text-slate-900">{t('paymentSuccessful')}</h1>
        <p className="mt-2 text-slate-600">{t('paymentSuccessMessage')}</p>
        <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
          {t('orderReference')}: <span className="font-semibold">{orderId}</span>
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white hover:bg-slate-700">
            {t('continueShopping')}
          </Link>
          <Link href={`/orders/${orderId}`} className="rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100">
            {t('viewOrderDetails')}
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  const { t } = useLanguage();

  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-16 text-slate-700">{t('loadingPaymentDetails')}</main>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}

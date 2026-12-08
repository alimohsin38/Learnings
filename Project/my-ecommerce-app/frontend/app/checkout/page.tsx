'use client';

import { CheckoutForm } from '@/components/CheckoutForm';
import { useLanguage } from '@/lib/language';

export default function CheckoutPage() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">{t('secureCheckout')}</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">{t('completePurchase')}</h1>
      </div>

      <CheckoutForm />
    </main>
  );
}

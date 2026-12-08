'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AUTH_STATE_EVENT, getStoredUser } from '@/lib/auth';
import { ProductGrid } from '@/components/ProductGrid';
import { useLanguage } from '@/lib/language';

const categories = [
  { name: 'Women', accent: 'from-pink-500 to-rose-400' },
  { name: 'Men', accent: 'from-sky-500 to-cyan-400' },
  { name: 'Home', accent: 'from-amber-400 to-orange-400' },
  { name: 'Beauty', accent: 'from-violet-500 to-purple-400' },
];

const promos = [
  { title: 'Festival Offers', subtitle: 'Up to 70% off', tone: 'bg-gradient-to-r from-pink-600 to-rose-500' },
  { title: 'New Season', subtitle: 'Fresh arrivals', tone: 'bg-gradient-to-r from-slate-900 to-slate-700' },
  { title: 'Daily Deals', subtitle: 'Under ₹999', tone: 'bg-gradient-to-r from-emerald-500 to-teal-500' },
];

export default function HomePage() {
  const [user, setUser] = useState<ReturnType<typeof getStoredUser>>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    syncUser();

    const onStorage = () => syncUser();
    const onAuthState = () => syncUser();

    window.addEventListener('storage', onStorage);
    window.addEventListener(AUTH_STATE_EVENT, onAuthState);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(AUTH_STATE_EVENT, onAuthState);
    };
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-[28px] bg-gradient-to-r from-rose-100 via-white to-sky-100 p-6 shadow-sm sm:p-8">
        <div className="grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-pink-600">{t('trendingNow')}</p>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">{t('premiumFashion')}</h1>
            <p className="mt-4 max-w-xl text-lg text-slate-600">{t('premiumCopy')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/landing" className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700">
                {t('exploreDeals')}
              </Link>
              {!user ? (
                <Link href="/login" className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100">
                  {t('login')}
                </Link>
              ) : null}
            </div>
          </div>

          <div className="rounded-[26px] bg-slate-900 p-5 text-white shadow-xl">
            <div className="rounded-[20px] bg-gradient-to-br from-pink-500 to-violet-600 p-5">
              <p className="text-sm uppercase tracking-[0.18em] text-pink-100">Mega sale</p>
              <h2 className="mt-3 text-3xl font-black">UP TO 70% OFF</h2>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-xl font-bold">₹799</div>
                  <div className="mt-1 text-pink-100">Sneakers</div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-xl font-bold">₹1,299</div>
                  <div className="mt-1 text-pink-100">Bags</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">{t('shopByCategory')}</h2>
          <Link href="/landing" className="text-sm font-semibold text-sky-600 hover:text-sky-700">
            {t('viewAll')}
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <div key={category.name} className={`rounded-[24px] bg-gradient-to-br ${category.accent} p-5 text-white shadow-sm`}>
              <div className="flex h-32 items-end justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-white/80">{t('newLabel')}</p>
                  <h3 className="mt-3 text-2xl font-bold">{category.name}</h3>
                </div>
                <div className="text-3xl">→</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {promos.map((promo) => (
          <div key={promo.title} className={`${promo.tone} rounded-[24px] p-5 text-white shadow-sm`}>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/80">{t('limitedTime')}</p>
            <h3 className="mt-3 text-2xl font-black">{promo.title}</h3>
            <p className="mt-2 text-base text-white/80">{promo.subtitle}</p>
          </div>
        ))}
      </section>

      <div className="mt-10">
        <ProductGrid />
      </div>
    </main>
  );
}

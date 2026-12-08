'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getStoredUser } from '@/lib/auth';
import { useLanguage } from '@/lib/language';

const categories = [
  { name: 'Women', tone: 'from-pink-500 to-rose-500' },
  { name: 'Men', tone: 'from-sky-500 to-cyan-500' },
  { name: 'Home', tone: 'from-amber-400 to-orange-500' },
  { name: 'Beauty', tone: 'from-violet-500 to-purple-500' },
];

const offers = [
  'Free delivery on orders above ₹999',
  'Up to 70% off on selected brands',
  'Easy returns and exchange support',
];

export default function LandingPage() {
  const [userName, setUserName] = useState('Shopper');
  const { t } = useLanguage();

  useEffect(() => {
    const user = getStoredUser();
    if (user?.name) {
      setUserName(user.name);
    }
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-[30px] bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-700 text-white shadow-xl">
        <div className="grid gap-8 px-6 py-10 md:grid-cols-[1.15fr_0.85fr] md:px-10 lg:px-14">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-sky-200">{t('welcomeLanding')}, {userName}</p>
            <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">{t('freshFinds')}</h1>
            <p className="mt-5 max-w-xl text-base text-slate-200">{t('premiumCopy')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">{t('locateApp')}</Link>
              <Link href="/account/orders" className="rounded-full border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">{t('trackOrders')}</Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-200">
              {offers.map((offer) => (
                <span key={offer} className="rounded-full border border-white/15 bg-white/5 px-3 py-2">{offer}</span>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] bg-white/10 p-5 backdrop-blur-sm ring-1 ring-white/15">
            <div className="rounded-[22px] bg-gradient-to-br from-pink-500 via-fuchsia-500 to-violet-600 p-5 shadow-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-pink-100">{t('thisWeek')}</p>
              <h2 className="mt-3 text-4xl font-black leading-none">{t('bigFashionDrop')}</h2>
              <p className="mt-3 text-base text-pink-50">{t('curatedPicks')}</p>

              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-2xl font-black">₹999</div>
                  <div className="mt-1 text-pink-100">Footwear</div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-2xl font-black">₹1,499</div>
                  <div className="mt-1 text-pink-100">Bags</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">{t('popularCategories')}</h2>
          <Link href="/" className="text-sm font-semibold text-sky-600 hover:text-sky-700">{t('seeAll')}</Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <div key={category.name} className={`rounded-[24px] bg-gradient-to-br ${category.tone} p-5 text-white shadow-sm`}>
              <div className="flex h-32 items-end justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/80">{t('trendingCategory')}</p>
                  <h3 className="mt-2 text-2xl font-bold">{category.name}</h3>
                </div>
                <div className="text-3xl">→</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">{t('trendingPicks')}</h2>
          <Link href="/" className="text-sm font-semibold text-sky-600 hover:text-sky-700">{t('shopAll')}</Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            { title: 'Everyday Essentials', badge: 'Best seller', color: 'from-sky-100 to-cyan-50' },
            { title: 'Premium Home', badge: 'New arrival', color: 'from-amber-100 to-orange-50' },
            { title: 'Wellness picks', badge: 'Eco', color: 'from-emerald-100 to-teal-50' },
          ].map((item) => (
            <div key={item.title} className={`rounded-[24px] bg-gradient-to-br ${item.color} p-5 shadow-sm`}>
              <div className="rounded-[18px] bg-white/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{item.badge}</p>
                <h3 className="mt-3 text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{t('curatedPicks')}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

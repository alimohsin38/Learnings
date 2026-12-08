'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { AUTH_STATE_EVENT, clearStoredUser, getStoredUser } from '@/lib/auth';
import { useCart } from '@/hooks/useCart';
import { LanguageSwitcher, useLanguage } from '@/lib/language';

export function Header() {
  const { itemCount } = useCart();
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

  const handleLogout = () => {
    clearStoredUser();
    setUser(null);
    window.location.href = '/';
  };

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-40">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
          ShopSphere
        </Link>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <LanguageSwitcher />
          <Link href="/" className="hover:text-slate-900">{t('products')}</Link>
          <Link href="/account/orders" className="hover:text-slate-900">{t('trackOrders')}</Link>
          {user ? (
            <>
              <span className="rounded-full bg-slate-100 px-3 py-2 font-medium text-slate-700">
                {t('hi')}, {user.name}
              </span>
              {user.role === 'admin' ? <Link href="/admin" className="hover:text-slate-900">{t('admin')}</Link> : null}
              <button type="button" onClick={handleLogout} className="rounded-full border border-slate-300 px-3 py-2 hover:bg-slate-100">
                {t('logout')}
              </button>
            </>
          ) : (
            <Link href="/login" className="hover:text-slate-900">{t('login')}</Link>
          )}
          <Link href="/cart" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-2 text-white hover:bg-slate-700">
            <ShoppingCart className="h-4 w-4" />
            <span>{t('cart')}</span>
            <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-900">{itemCount}</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}

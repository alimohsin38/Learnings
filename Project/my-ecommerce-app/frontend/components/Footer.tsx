'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AUTH_STATE_EVENT, getStoredUser } from '@/lib/auth';
import { useLanguage } from '@/lib/language';

export function Footer() {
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
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-slate-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <p>© 2026 ShopSphere. {t('allRightsReserved')}</p>
        <div className="flex items-center gap-4">
          {user ? (
            <p className="font-medium text-slate-700">
              {t('welcomeBack')}, {user.name}
            </p>
          ) : (
            <Link href="/login" className="font-medium text-slate-700 hover:text-slate-900">
              {t('login')}
            </Link>
          )}
          <Link href="/account/orders" className="hover:text-slate-900">
            {t('trackOrders')}
          </Link>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartProvider } from '@/components/CartProvider';
import { LanguageProvider } from '@/lib/language';

export const metadata: Metadata = {
  title: 'ShopSphere | Ecommerce Store',
  description: 'A modern full-stack ecommerce application with secure payments and order tracking.',
  icons: {
    icon: '/shopphere-icon.svg',
    shortcut: '/shopphere-icon.svg',
    apple: '/shopphere-icon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <LanguageProvider>
          <CartProvider>
            <div className="flex min-h-screen flex-col">
              <Header />
              <div className="flex-1">{children}</div>
              <Footer />
            </div>
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

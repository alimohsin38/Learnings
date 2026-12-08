import Link from 'next/link';
import { ArrowUpRight, Bell, BriefcaseBusiness, DollarSign, FileText, LayoutDashboard, MapPinned, ShieldCheck, ShoppingBag, UserCircle2 } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/sub-admin', icon: LayoutDashboard },
  { label: 'My Shops', href: '/sub-admin/shops', icon: ShoppingBag },
  { label: 'Shop Details', href: '/sub-admin/shops/shop-1001', icon: BriefcaseBusiness },
  { label: 'Shop Performance', href: '/sub-admin/performance', icon: MapPinned },
  { label: 'Commission Overview', href: '/sub-admin/commissions', icon: DollarSign },
  { label: 'Commission History', href: '/sub-admin/commission-history', icon: FileText },
  { label: 'Payout History', href: '/sub-admin/payouts', icon: DollarSign },
  { label: 'Shop Marketplace', href: '/sub-admin/marketplace', icon: ShieldCheck },
  { label: 'Purchase Requests', href: '/sub-admin/purchase-requests', icon: ShoppingBag },
  { label: 'Payment Verification', href: '/sub-admin/payment-verification', icon: FileText },
  { label: 'Shop Sale Requests', href: '/sub-admin/sale-requests', icon: BriefcaseBusiness },
  { label: 'Transfer History', href: '/sub-admin/transfers', icon: FileText },
  { label: 'Reassignment', href: '/sub-admin/reassignment', icon: ShieldCheck },
  { label: 'Audit Log', href: '/sub-admin/audit-log', icon: Bell },
  { label: 'Shop Visit Requests', href: '/sub-admin/visit-requests', icon: MapPinned },
  { label: 'Notifications', href: '/sub-admin/notifications', icon: Bell },
  { label: 'Profile', href: '/sub-admin/profile', icon: UserCircle2 },
] as const;

export default function SubAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 border-r border-slate-800 bg-slate-950/80 p-5 lg:block">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 font-black text-white">S</div>
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-emerald-300">Dukaan360</div>
              <div className="text-sm text-slate-400">Sub-Admin</div>
            </div>
          </div>

          <nav className="mt-6 space-y-2">
            {navItems.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} className="flex items-center justify-between rounded-2xl border border-transparent px-3 py-2.5 text-sm text-slate-300 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white">
                <span className="flex items-center gap-3"><Icon className="h-4 w-4" />{label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1">
          <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
            <div className="flex items-center justify-between px-5 py-4 md:px-8">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Portfolio operations</p>
                <h1 className="mt-1 text-xl font-bold text-white md:text-2xl">Sub-Admin Portal</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200">Portfolio: 4 shops</div>
              </div>
            </div>
          </header>
          <div className="p-5 md:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

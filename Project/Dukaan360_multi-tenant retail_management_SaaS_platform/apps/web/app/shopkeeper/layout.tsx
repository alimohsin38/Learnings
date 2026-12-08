import Link from 'next/link';
import { ArrowUpRight, Bell, Boxes, BriefcaseBusiness, CreditCard, FileText, LayoutDashboard, Package2, ReceiptText, Settings, ShoppingCart, Users } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', href: '/shopkeeper', icon: LayoutDashboard },
  { label: 'POS Billing', href: '/shopkeeper/pos', icon: ReceiptText },
  { label: 'Products', href: '/shopkeeper/products', icon: Package2 },
  { label: 'Categories', href: '/shopkeeper/categories', icon: Boxes },
  { label: 'Inventory', href: '/shopkeeper/inventory', icon: BriefcaseBusiness },
  { label: 'Purchases', href: '/shopkeeper/purchases', icon: ShoppingCart },
  { label: 'Sales', href: '/shopkeeper/sales', icon: CreditCard },
  { label: 'Returns', href: '/shopkeeper/returns', icon: FileText },
  { label: 'Customers', href: '/shopkeeper/customers', icon: Users },
  { label: 'Customer Khata', href: '/shopkeeper/customer-khata', icon: FileText },
  { label: 'Suppliers', href: '/shopkeeper/suppliers', icon: BriefcaseBusiness },
  { label: 'Expenses', href: '/shopkeeper/expenses', icon: ReceiptText },
  { label: 'Employees', href: '/shopkeeper/employees', icon: Users },
  { label: 'Branches', href: '/shopkeeper/branches', icon: ShoppingCart },
  { label: 'Accounting', href: '/shopkeeper/accounting', icon: CreditCard },
  { label: 'Reports', href: '/shopkeeper/reports', icon: FileText },
  { label: 'Subscription', href: '/shopkeeper/subscription', icon: Bell },
  { label: 'Payment History', href: '/shopkeeper/payment-history', icon: CreditCard },
  { label: 'Settings', href: '/shopkeeper/settings', icon: Settings },
] as const;

export default function ShopkeeperLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 border-r border-slate-800 bg-slate-950/80 p-5 lg:block">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500 font-black text-white">K</div>
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-indigo-300">Dukaan360</div>
              <div className="text-sm text-slate-400">Shopkeeper</div>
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
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Retail operations</p>
                <h1 className="mt-1 text-xl font-bold text-white md:text-2xl">Shopkeeper Portal</h1>
              </div>
              <div className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200">Bluebird Mart</div>
            </div>
          </header>
          <div className="p-5 md:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

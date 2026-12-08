import Link from 'next/link';
import { ArrowLeft, Building2, CheckCircle2, CreditCard, DollarSign, FileText, ShieldCheck, Users } from 'lucide-react';

type ShopOwner = { name: string; role: string; status: string };
type ShopEmployee = { name: string; role: string; status: string };
type ShopCustomer = { name: string; totalOrders: number; spend: number };
type PaymentEntry = { id: string; amount: number; status: string; date: string };
type AuditRecord = { id: string; message: string; timestamp: string; actor: string };
type AccountingSummary = { revenue: number; expenses: number; net: number; ledgerBalance: number };
type ShopRecord = {
  id: string;
  name: string;
  owner: string;
  status: string;
  city: string;
  category: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
  assignedSubAdmin: string;
  subscription: string;
  monthlyRevenue: string;
  owners: ShopOwner[];
  employees: ShopEmployee[];
  customers: ShopCustomer[];
  paymentHistory: PaymentEntry[];
  accounting: AccountingSummary;
  financialYears: Array<{ year: string; revenue: number; profit: number }>;
  auditTrail: AuditRecord[];
};

const demoShopBase: ShopRecord = {
  id: 'shop-1001',
  name: 'DEMO - Bluebird Mart',
  owner: 'Rohan Mehta',
  status: 'ACTIVE',
  city: 'Bengaluru',
  category: 'Electronics',
  email: 'rohan@demo.dukaan360.com',
  phone: '+91 98765 43210',
  address: 'DEMO - MG Road, Bengaluru',
  gstin: '29ABCDE1234F1Z5',
  assignedSubAdmin: 'Aarav Nair',
  subscription: 'ACTIVE',
  monthlyRevenue: '₹2.45L',
  owners: [
    { name: 'Rohan Mehta', role: 'Owner', status: 'Verified' },
    { name: 'Aarav Nair', role: 'Operations Lead', status: 'Active' },
  ],
  employees: [
    { name: 'Pooja', role: 'Store Manager', status: 'Active' },
    { name: 'Sameer', role: 'Cashier', status: 'Active' },
  ],
  customers: [
    { name: 'Rahul', totalOrders: 28, spend: 8420 },
    { name: 'Meera', totalOrders: 19, spend: 6220 },
  ],
  paymentHistory: [
    { id: 'INV-1001', amount: 12500, status: 'PAID', date: '2026-11-15' },
    { id: 'INV-1002', amount: 9700, status: 'PENDING', date: '2026-11-08' },
  ],
  accounting: { revenue: 124500, expenses: 68500, net: 56000, ledgerBalance: 32200 },
  financialYears: [
    { year: '2025-26', revenue: 960000, profit: 217000 },
    { year: '2024-25', revenue: 845000, profit: 187000 },
  ],
  auditTrail: [
    { id: 'AUD-1001', message: 'KYC verification completed for shop owner', timestamp: '2026-11-16T10:15:00.000Z', actor: 'SUPER_ADMIN' },
    { id: 'AUD-1002', message: 'Sub-admin assignment updated for operations review', timestamp: '2026-11-15T09:00:00.000Z', actor: 'SUPER_ADMIN' },
  ],
};

const shopCatalog: Record<string, ShopRecord> = {
  'shop-1001': demoShopBase,
  'shop-1002': { ...demoShopBase, id: 'shop-1002', name: 'DEMO - Urban Cart', owner: 'Sana Iqbal', status: 'PENDING', city: 'Hyderabad', assignedSubAdmin: 'Not assigned', subscription: 'TRIAL' },
};

const tabs = ['Overview', 'Owner & Employees', 'Customers', 'Subscription', 'Payment History', 'Accounting', 'Audit'];

export default async function ShopDetailPage({ params }: { params: Promise<{ shopId: string }> }) {
  const { shopId } = await params;
  const shop = shopCatalog[shopId] ?? shopCatalog['shop-1001'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link href="/admin/shops" className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200">
          <ArrowLeft className="h-4 w-4" />
          Back to shops
        </Link>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-100">{shop.status}</span>
      </div>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Shop profile</p>
            <h2 className="mt-2 text-3xl font-bold text-white">{shop.name}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200">Approve</button>
            <button className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">Request info</button>
            <button className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">Suspend</button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Owner</div><div className="mt-2 text-xl font-bold text-white">{shop.owner}</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Assigned sub-admin</div><div className="mt-2 text-xl font-bold text-white">{shop.assignedSubAdmin}</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Monthly revenue</div><div className="mt-2 text-xl font-bold text-white">{shop.monthlyRevenue}</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Subscription</div><div className="mt-2 text-xl font-bold text-white">{shop.subscription}</div></div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button key={tab} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${tab === 'Overview' ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-100' : 'border-slate-700 bg-slate-950 text-slate-300'}`}>
              {tab}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2 text-slate-300"><Building2 className="h-4 w-4 text-indigo-300" /> Overview</div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Category</div><div className="mt-2 text-lg font-semibold text-white">{shop.category}</div></div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Location</div><div className="mt-2 text-lg font-semibold text-white">{shop.city}</div></div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Email</div><div className="mt-2 text-lg font-semibold text-white">{shop.email}</div></div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Phone</div><div className="mt-2 text-lg font-semibold text-white">{shop.phone}</div></div>
              <div className="md:col-span-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Address</div><div className="mt-2 text-lg font-semibold text-white">{shop.address}</div></div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2 text-slate-300"><Users className="h-4 w-4 text-indigo-300" /> Owner & employees</div>
            <div className="mt-5 space-y-3">
              {shop.owners.map((person: ShopOwner) => (
                <div key={person.name} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                  <div>
                    <div className="font-medium text-white">{person.name}</div>
                    <div className="text-xs text-slate-400">{person.role}</div>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-100">{person.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2 text-slate-300"><FileText className="h-4 w-4 text-indigo-300" /> Audit trail</div>
            <div className="mt-5 space-y-3">
              {shop.auditTrail.map((record: AuditRecord) => (
                <div key={record.id} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium text-white">{record.actor}</div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{record.id}</div>
                  </div>
                  <div className="mt-2 text-sm text-slate-300">{record.message}</div>
                  <div className="mt-2 text-[11px] uppercase tracking-[0.2em] text-slate-500">{new Date(record.timestamp).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2 text-slate-300"><CreditCard className="h-4 w-4 text-indigo-300" /> Payment status</div>
            <div className="mt-5 space-y-3">
              {shop.paymentHistory.map((entry: PaymentEntry) => (
                <div key={entry.id} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                  <div>
                    <div className="font-medium text-white">{entry.id}</div>
                    <div className="text-xs text-slate-400">{entry.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-white">₹{entry.amount.toLocaleString()}</div>
                    <div className="text-xs text-slate-400">{entry.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2 text-slate-300"><DollarSign className="h-4 w-4 text-indigo-300" /> Accounting</div>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3"><span className="text-slate-400">Revenue</span><span className="font-medium text-white">₹{shop.accounting.revenue.toLocaleString()}</span></div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3"><span className="text-slate-400">Expenses</span><span className="font-medium text-white">₹{shop.accounting.expenses.toLocaleString()}</span></div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3"><span className="text-slate-400">Net</span><span className="font-medium text-white">₹{shop.accounting.net.toLocaleString()}</span></div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3"><span className="text-slate-400">Ledger</span><span className="font-medium text-white">₹{shop.accounting.ledgerBalance.toLocaleString()}</span></div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center gap-2 text-slate-300"><CheckCircle2 className="h-4 w-4 text-indigo-300" /> Compliance & KYC</div>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3"><span className="text-slate-400">GSTIN</span><span className="font-medium text-white">{shop.gstin}</span></div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3"><span className="text-slate-400">KYC</span><span className="font-medium text-white">Verified</span></div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3"><span className="text-slate-400">Risk</span><span className="font-medium text-white">Low</span></div>
            </div>
          </div>
        </div>
      </section>

      <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
        <div className="flex items-center gap-2 font-medium"><ShieldCheck className="h-4 w-4" /> DEMO status</div>
        <p className="mt-2 text-emerald-50/80">This shop record is a demo representation of the Super Admin experience and should not be used as production operational data.</p>
      </div>
    </div>
  );
}

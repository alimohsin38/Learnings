import Link from 'next/link';
import { ArrowLeft, CircleDollarSign, ShieldCheck, TrendingUp } from 'lucide-react';

const shop = {
  id: 'shop-1001',
  name: 'DEMO - Bluebird Mart',
  city: 'Bengaluru',
  owner: 'Rohan Mehta',
  status: 'ACTIVE',
  category: 'Electronics',
  monthlyRevenue: '₹2.45L',
  commissionRate: '8%',
  payout: '₹18.4K',
};

export default function ShopDetailPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link href="/sub-admin/shops" className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"><ArrowLeft className="h-4 w-4" />Back</Link>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-100">{shop.status}</span>
      </div>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Assigned shop</p>
            <h2 className="mt-2 text-3xl font-bold text-white">{shop.name}</h2>
          </div>
          <div className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">{shop.category}</div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Owner</div><div className="mt-2 text-xl font-bold text-white">{shop.owner}</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">City</div><div className="mt-2 text-xl font-bold text-white">{shop.city}</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Revenue</div><div className="mt-2 text-xl font-bold text-white">{shop.monthlyRevenue}</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-[0.2em] text-slate-500">Commission</div><div className="mt-2 text-xl font-bold text-white">{shop.commissionRate}</div></div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-2 text-slate-300"><TrendingUp className="h-4 w-4 text-emerald-300" /> Shop performance</div>
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-sm text-slate-400">Monthly GMV</div><div className="mt-2 text-2xl font-bold text-white">₹2.45L</div></div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-sm text-slate-400">Visitor conversion</div><div className="mt-2 text-2xl font-bold text-white">18.3%</div></div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-2 text-slate-300"><CircleDollarSign className="h-4 w-4 text-emerald-300" /> Commission status</div>
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-sm text-slate-400">Available payout</div><div className="mt-2 text-2xl font-bold text-white">{shop.payout}</div></div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-sm text-slate-400">Last payout</div><div className="mt-2 text-2xl font-bold text-white">₹18.4K</div></div>
          </div>
        </div>
      </section>

      <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
        <div className="flex items-center gap-2 font-medium"><ShieldCheck className="h-4 w-4" /> Access note</div>
        <p className="mt-2 text-emerald-50/80">Sub-admins can only review shops assigned to their portfolio. Cross-tenant access is blocked by backend authorization rules.</p>
      </div>
    </div>
  );
}

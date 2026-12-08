import Link from 'next/link';
import { ArrowRight, CreditCard, Package, Receipt, TrendingUp } from 'lucide-react';

const metrics = [
  { label: 'Gross sales', value: '₹2.48L', icon: CreditCard },
  { label: 'Inventory health', value: '92%', icon: Package },
  { label: 'Returns', value: '₹5.2K', icon: Receipt },
  { label: 'Net margin', value: '18.4%', icon: TrendingUp },
];

export default function ShopkeeperDashboardPage() {
  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-400">{label}</div>
              <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-300"><Icon className="h-4 w-4" /></div>
            </div>
            <div className="mt-6 text-3xl font-black text-white">{value}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="mb-4 text-lg font-semibold text-white">Daily sales trend</div>
          <div className="flex h-52 items-end gap-3">
            {[28, 38, 42, 56, 62, 75, 88].map((value, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-3">
                <div className="w-full rounded-t-2xl bg-gradient-to-t from-indigo-500 to-cyan-400" style={{ height: `${value}%` }} />
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="mb-4 text-lg font-semibold text-white">Quick actions</div>
          <div className="space-y-3">
            {['Open POS', 'Add inventory', 'View reports', 'Review suppliers'].map((action) => (
              <div key={action} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-200">{action}</div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Link href="/shopkeeper/pos" className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400">
          Open POS
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

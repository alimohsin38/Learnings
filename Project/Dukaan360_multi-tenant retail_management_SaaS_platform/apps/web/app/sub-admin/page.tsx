import Link from 'next/link';
import { ArrowRight, BriefcaseBusiness, CircleDollarSign, MapPinned, TrendingUp, Users } from 'lucide-react';

const metrics = [
  { label: 'Active shops', value: '3', icon: BriefcaseBusiness },
  { label: 'Monthly revenue', value: '₹84.6L', icon: TrendingUp },
  { label: 'Commission due', value: '₹1.84L', icon: CircleDollarSign },
  { label: 'Visits scheduled', value: '4', icon: MapPinned },
];

const alerts = [
  { title: 'DEMO - Commission payout', detail: 'Next payout is scheduled for 25 Nov 2026.', type: 'success' },
  { title: 'DEMO - Visit request', detail: 'Green Basket requested an operational review.', type: 'info' },
  { title: 'DEMO - Sales momentum', detail: 'Bluebird Mart delivered 12% higher revenue this month.', type: 'neutral' },
];

export default function SubAdminDashboardPage() {
  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">{label}</span>
              <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-300"><Icon className="h-4 w-4" /></div>
            </div>
            <div className="mt-6 text-3xl font-black text-white">{value}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Portfolio trend</p>
              <h2 className="mt-2 text-2xl font-bold text-white">Revenue and operational health</h2>
            </div>
            <button className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200">Export</button>
          </div>
          <div className="mt-8 flex h-52 items-end gap-3">
            {[38, 52, 60, 74, 62, 86, 94].map((value, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-3">
                <div className="w-full rounded-t-2xl bg-gradient-to-t from-emerald-500 to-cyan-400" style={{ height: `${value}%` }} />
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][index]}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Team notes</h2>
            <Users className="h-4 w-4 text-emerald-300" />
          </div>
          <div className="mt-5 space-y-3">
            {alerts.map(({ title, detail, type }) => (
              <div key={title} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className={`mb-2 inline-flex rounded-full px-2 py-1 text-[10px] font-medium ${type === 'success' ? 'bg-emerald-500/10 text-emerald-200' : type === 'info' ? 'bg-cyan-500/10 text-cyan-200' : 'bg-slate-700 text-slate-200'}`}>
                  {type}
                </div>
                <div className="font-medium text-white">{title}</div>
                <div className="mt-1 text-sm text-slate-400">{detail}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Link href="/sub-admin/shops" className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400">
          View portfolio
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

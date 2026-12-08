import Link from 'next/link';
import { ArrowRight, BarChart3, Package, ShoppingCart, Users } from 'lucide-react';

const metrics = [
  { label: 'Active tenants', value: '128', icon: Users },
  { label: 'Orders today', value: '1,284', icon: ShoppingCart },
  { label: 'Inventory synced', value: '94.2%', icon: Package },
  { label: 'Revenue trend', value: '+18.4%', icon: BarChart3 },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-16 px-6 py-12">
        <header className="flex items-center justify-between rounded-full border border-slate-800 bg-slate-900/70 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 font-bold text-white">D</div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">Dukaan360</p>
              <p className="text-xs text-slate-400">Retail Intelligence Suite</p>
            </div>
          </div>
          <button className="rounded-full border border-indigo-500/40 bg-indigo-500/15 px-4 py-2 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/25">
            Open portal
          </button>
        </header>

        <section className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              Multi-tenant SaaS foundation ready
            </div>
            <div className="space-y-5">
              <h1 className="max-w-xl text-5xl font-black leading-tight tracking-tight text-white md:text-6xl">
                Run your retail operations from one scalable platform.
              </h1>
              <p className="max-w-xl text-lg text-slate-300">
                Dukaan360 brings together tenant orchestration, inventory, orders, finance, and operations
                into one secure SaaS backend and frontend foundation built for growth.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/admin" className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400">
                Launch dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <button className="rounded-full border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500">
                View architecture
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-indigo-950/40">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-medium text-slate-300">Live overview</p>
              <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-300">
                Healthy
              </span>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">System health</p>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-black text-white">99.96%</p>
                    <p className="text-sm text-slate-400">API uptime</p>
                  </div>
                  <div className="h-10 w-20 rounded-full bg-gradient-to-r from-emerald-500 to-indigo-500" />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Tenants</p>
                  <p className="mt-2 text-2xl font-bold text-white">128</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Orders</p>
                  <p className="mt-2 text-2xl font-bold text-white">1.28k</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sm text-slate-400">{label}</p>
                <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-300">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="text-3xl font-black text-white">{value}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}

import Link from 'next/link';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, Mail, Phone } from 'lucide-react';

const subAdmins = [
  { id: 'SA-1001', name: 'DEMO - Aarav Nair', shops: 4, region: 'Bengaluru', status: 'ACTIVE', email: 'aarav@demo.dukaan360.com', phone: '+91 90000 11122' },
  { id: 'SA-1002', name: 'DEMO - Priya Shah', shops: 3, region: 'Hyderabad', status: 'ACTIVE', email: 'priya@demo.dukaan360.com', phone: '+91 90900 21213' },
  { id: 'SA-1003', name: 'DEMO - Rahul Das', shops: 2, region: 'Mysuru', status: 'ON_LEAVE', email: 'rahul@demo.dukaan360.com', phone: '+91 91009 33344' },
];

export default function SubAdminsPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Assigned shops</div>
          <div className="mt-2 text-3xl font-black text-white">18</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Active admins</div>
          <div className="mt-2 text-3xl font-black text-white">12</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">On leave</div>
          <div className="mt-2 text-3xl font-black text-white">3</div>
        </div>
      </section>

      <section className="space-y-4">
        {subAdmins.map((admin) => (
          <div key={admin.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 font-bold text-white">
                  {admin.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
                </div>
                <div>
                  <div className="text-lg font-semibold text-white">{admin.name}</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">{admin.id}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`rounded-full border px-2 py-1 text-xs ${admin.status === 'ACTIVE' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100' : 'border-amber-500/30 bg-amber-500/10 text-amber-100'}`}>
                  {admin.status}
                </span>
                <Link href="/admin/shops" className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200">
                  View shops
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex items-center gap-2 text-slate-400"><BriefcaseBusiness className="h-4 w-4" /> Assigned shops</div>
                <div className="mt-2 text-xl font-bold text-white">{admin.shops}</div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex items-center gap-2 text-slate-400"><Mail className="h-4 w-4" /> Email</div>
                <div className="mt-2 text-sm text-white">{admin.email}</div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex items-center gap-2 text-slate-400"><Phone className="h-4 w-4" /> Phone</div>
                <div className="mt-2 text-sm text-white">{admin.phone}</div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300">
              <span>Region</span>
              <span className="font-medium text-white">{admin.region}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
        <div className="flex items-center gap-2 font-medium">
          <BadgeCheck className="h-4 w-4" />
          DEMO compliance note
        </div>
        <p className="mt-2 text-emerald-50/80">All sub-admin assignments and operations are demo-only and must be treated as sample portfolio data.</p>
      </div>
    </div>
  );
}

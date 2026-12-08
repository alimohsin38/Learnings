import Link from 'next/link';
import { ArrowRight, BadgeDollarSign, Building2, CircleAlert, Clock3, CreditCard, TrendingUp, Users2 } from 'lucide-react';

const metrics = [
  { label: 'Total shops', value: '128', delta: '+12.5%', tone: 'indigo', icon: Building2 },
  { label: 'Active subscriptions', value: '92', delta: '+8.2%', tone: 'emerald', icon: CreditCard },
  { label: 'Pending approvals', value: '21', delta: '-3.1%', tone: 'amber', icon: CircleAlert },
  { label: 'Monthly revenue', value: '₹18.4L', delta: '+15.7%', tone: 'cyan', icon: TrendingUp },
];

const activity = [
  { id: 'ACT-101', title: 'DEMO - Bluebird Mart approved', detail: 'KYC verification cleared and shop moved to ACTIVE status.', time: '10 mins ago', type: 'approval' },
  { id: 'ACT-102', title: 'DEMO - Invoice dispute resolved', detail: 'Finance review completed for Urban Cart payment follow-up.', time: '38 mins ago', type: 'payment' },
  { id: 'ACT-103', title: 'DEMO - New sub-admin assigned', detail: 'Priya Shah assigned to Green Basket under operations review.', time: '2 hours ago', type: 'ops' },
  { id: 'ACT-104', title: 'DEMO - Trial period extended', detail: 'Lotus Corner extended from 14 to 30 days.', time: '6 hours ago', type: 'subscription' },
];

const taskList = [
  { title: 'Registration review queue', count: '14 awaiting decision', tone: 'amber', href: '/admin/approvals' },
  { title: 'Portfolio shops', count: '12 active+pending', tone: 'indigo', href: '/admin/shops' },
  { title: 'Sub-admin coverage', count: '8 assigned shops', tone: 'emerald', href: '/admin/sub-admins' },
] as const;

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, delta, tone, icon: Icon }) => (
          <div key={label} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-400">{label}</div>
              <div className={`rounded-xl p-2 ${tone === 'indigo' ? 'bg-indigo-500/10 text-indigo-300' : tone === 'emerald' ? 'bg-emerald-500/10 text-emerald-300' : tone === 'amber' ? 'bg-amber-500/10 text-amber-300' : 'bg-cyan-500/10 text-cyan-300'}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-6 text-3xl font-black text-white">{value}</div>
            <div className="mt-2 text-xs font-medium text-slate-400">{delta} vs last month</div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Portfolio trend</p>
              <h2 className="mt-2 text-2xl font-bold text-white">Monthly revenue momentum</h2>
            </div>
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
              Healthy growth
            </div>
          </div>

          <div className="mt-8 flex h-52 items-end gap-3">
            {[42, 58, 49, 76, 67, 89, 102].map((value, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-3">
                <div className="w-full rounded-t-2xl bg-gradient-to-t from-indigo-500 to-cyan-400" style={{ height: `${value}%` }} />
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][index]}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Priority tasks</h2>
            <BadgeDollarSign className="h-4 w-4 text-indigo-300" />
          </div>

          <div className="mt-5 space-y-3">
            {taskList.map(({ title, count, tone, href }) => (
              <Link key={title} href={href} className="block rounded-2xl border border-slate-800 bg-slate-950/60 p-4 transition hover:border-slate-700">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="font-medium text-white">{title}</div>
                    <div className="mt-1 text-xs text-slate-400">{count}</div>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-medium ${tone === 'amber' ? 'bg-amber-500/10 text-amber-200' : tone === 'indigo' ? 'bg-indigo-500/10 text-indigo-200' : 'bg-emerald-500/10 text-emerald-200'}`}>
                    {tone}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Recent activity</p>
              <h2 className="mt-2 text-xl font-bold text-white">Live portfolio updates</h2>
            </div>
            <button className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200">Export</button>
          </div>

          <div className="mt-6 space-y-4">
            {activity.map(({ id, title, detail, time, type }) => (
              <div key={id} className="flex gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className={`mt-1 h-2.5 w-2.5 rounded-full ${type === 'approval' ? 'bg-emerald-400' : type === 'payment' ? 'bg-cyan-400' : type === 'ops' ? 'bg-indigo-400' : 'bg-amber-400'}`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium text-white">{title}</div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{type}</div>
                  </div>
                  <div className="mt-1 text-sm text-slate-400">{detail}</div>
                  <div className="mt-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-slate-500">
                    <Clock3 className="h-3 w-3" />
                    {time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Tenant health</h2>
            <Users2 className="h-4 w-4 text-indigo-300" />
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                <span>Active shops</span>
                <span>92%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800">
                <div className="h-2.5 w-[92%] rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                <span>Compliance check</span>
                <span>87%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800">
                <div className="h-2.5 w-[87%] rounded-full bg-gradient-to-r from-indigo-500 to-violet-400" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                <span>Subscription retention</span>
                <span>79%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800">
                <div className="h-2.5 w-[79%] rounded-full bg-gradient-to-r from-amber-500 to-orange-400" />
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            <div className="font-medium">DEMO alert</div>
            <p className="mt-2 text-emerald-50/80">All data in this portal is labeled DEMO and should not be treated as live business information.</p>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Link href="/admin/approvals" className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400">
          Review registrations
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

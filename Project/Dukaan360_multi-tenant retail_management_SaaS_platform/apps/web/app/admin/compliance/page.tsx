import { AlertTriangle, BadgeCheck, FileSearch, ShieldCheck } from 'lucide-react';

const checks = [
  { title: 'KYC validation', status: 'Verified', detail: '7 shops require review', tone: 'emerald' },
  { title: 'GST compliance', status: 'Healthy', detail: '95% of tenants synced', tone: 'indigo' },
  { title: 'Subscription audit', status: 'Flagged', detail: '3 disputed invoices', tone: 'amber' },
];

export default function CompliancePage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        {checks.map((check) => (
          <div key={check.title} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm text-slate-400">{check.title}</div>
              <div className={`rounded-full px-2 py-1 text-[10px] font-medium ${check.tone === 'emerald' ? 'bg-emerald-500/10 text-emerald-200' : check.tone === 'indigo' ? 'bg-indigo-500/10 text-indigo-200' : 'bg-amber-500/10 text-amber-200'}`}>
                {check.status}
              </div>
            </div>
            <div className="mt-4 text-sm text-slate-300">{check.detail}</div>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex items-center gap-2 text-white"><FileSearch className="h-4 w-4 text-indigo-300" /> Monitoring queue</div>
        <div className="mt-5 space-y-3">
          {[{ title: 'DEMO - Retail Risk Scan', detail: 'KYC mismatch on 2 records', icon: AlertTriangle }, { title: 'DEMO - Finance review', detail: 'Invoice approval pending for 3 shops', icon: BadgeCheck }, { title: 'DEMO - Legal review', detail: 'Payment policy check due this week', icon: ShieldCheck }].map(({ title, detail, icon: Icon }) => (
            <div key={title} className="flex gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-300"><Icon className="h-4 w-4" /></div>
              <div>
                <div className="font-medium text-white">{title}</div>
                <div className="mt-1 text-sm text-slate-400">{detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

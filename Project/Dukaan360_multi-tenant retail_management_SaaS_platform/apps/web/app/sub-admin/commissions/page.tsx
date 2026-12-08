const commissionOverview = { locked: '₹62K', pending: '₹18.4K', paid: '₹32K', nextPayout: '2026-11-25' };

export default function CommissionOverviewPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        {Object.entries(commissionOverview).map(([label, value]) => (
          <div key={label} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-sm text-slate-400 capitalize">{label === 'nextPayout' ? 'Next payout' : label}</div>
            <div className="mt-3 text-2xl font-black text-white">{value}</div>
          </div>
        ))}
      </section>
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="mb-4 text-lg font-semibold text-white">Commission model</div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-sm text-slate-400">Base rate</div><div className="mt-2 text-xl font-bold text-white">7-9%</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-sm text-slate-400">Performance bonus</div><div className="mt-2 text-xl font-bold text-white">2%</div></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"><div className="text-sm text-slate-400">Settlement window</div><div className="mt-2 text-xl font-bold text-white">14 days</div></div>
        </div>
      </section>
    </div>
  );
}

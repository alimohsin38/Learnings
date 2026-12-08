const ledgers = [
  { id: 'COM-101', shop: 'Royal Sweets', owner: 'Admin B', amount: 100, period: '2026-11', status: 'APPROVED' },
  { id: 'COM-102', shop: 'Bluebird Mart', owner: 'Admin A', amount: 100, period: '2026-11', status: 'PAID' },
  { id: 'COM-103', shop: 'Green Basket', owner: 'Admin A', amount: 100, period: '2026-10', status: 'ADJUSTED' },
];

export default function CommissionLedgerPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Commission ledger</p>
        <h2 className="mt-2 text-3xl font-black text-white">Eligible commission entries</h2>
      </section>

      <div className="space-y-4">
        {ledgers.map((entry) => (
          <div key={entry.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{entry.id}</div>
                <div className="mt-2 text-xl font-bold text-white">{entry.shop}</div>
                <div className="mt-1 text-sm text-slate-400">Current owner: {entry.owner}</div>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-100">{entry.status}</span>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-200">
              <span>Commission amount</span>
              <span className="text-xl font-bold text-white">₹{entry.amount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

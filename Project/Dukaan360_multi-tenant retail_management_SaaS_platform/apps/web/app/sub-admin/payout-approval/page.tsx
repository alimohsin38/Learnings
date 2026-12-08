const payouts = [
  { id: 'PAYOUT-1001', shop: 'Royal Sweets', owner: 'Admin B', amount: 100, period: '2026-11', status: 'PENDING' },
  { id: 'PAYOUT-1002', shop: 'Bluebird Mart', owner: 'Admin A', amount: 100, period: '2026-10', status: 'APPROVED' },
];

export default function PayoutApprovalPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Payout approval</p>
        <h2 className="mt-2 text-3xl font-black text-white">Commission payout queue</h2>
      </section>

      <div className="space-y-4">
        {payouts.map((item) => (
          <div key={item.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{item.id}</div>
                <div className="mt-2 text-xl font-bold text-white">{item.shop}</div>
                <div className="mt-1 text-sm text-slate-400">Owner: {item.owner}</div>
              </div>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-xs text-amber-100">{item.status}</span>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-200">
              <span>Gross payout</span>
              <span className="text-xl font-bold text-white">₹{item.amount}</span>
            </div>
            <div className="mt-4 flex gap-3">
              <button className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-100">Approve</button>
              <button className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-100">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

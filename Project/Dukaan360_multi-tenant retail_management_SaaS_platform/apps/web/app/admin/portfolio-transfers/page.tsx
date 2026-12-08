const approvalQueue = [
  {
    id: 'TR-2041',
    shop: 'Royal Sweets',
    seller: 'SUPER_ADMIN',
    buyer: 'Admin B',
    amount: 8250,
    fee: 250,
    paymentId: 'pay_royal_1',
    status: 'Payment verified',
  },
  {
    id: 'TR-2042',
    shop: 'Bluebird Mart',
    seller: 'Admin A',
    buyer: 'Admin B',
    amount: 12600,
    fee: 400,
    paymentId: 'pay_bluebird_2',
    status: 'Pending review',
  },
];

export default function PortfolioTransfersPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Approval panel</p>
        <h2 className="mt-2 text-3xl font-black text-white">Shop transfer approvals</h2>
      </section>

      <section className="space-y-4">
        {approvalQueue.map((item) => (
          <div key={item.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{item.id}</div>
                <div className="mt-2 text-2xl font-bold text-white">{item.shop}</div>
                <div className="mt-1 text-sm text-slate-400">{item.seller} → {item.buyer}</div>
              </div>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-xs text-amber-100">{item.status}</span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Portfolio price</div>
                <div className="mt-2 text-xl font-bold text-white">₹{item.amount.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Transfer fee</div>
                <div className="mt-2 text-xl font-bold text-white">₹{item.fee.toLocaleString('en-IN')}</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Payment</div>
                <div className="mt-2 text-xl font-bold text-white">{item.paymentId}</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Audit</div>
                <div className="mt-2 text-xl font-bold text-white">Locked</div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-100">Approve</button>
              <button className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-100">Reject</button>
              <button className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-100">Cancel</button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

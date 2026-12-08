const requests = [
  {
    id: 'TR-2041',
    shop: 'Royal Sweets',
    buyer: 'Admin B',
    amount: 8250,
    fee: 250,
    status: 'PAYMENT_VERIFIED',
    date: '2026-11-16',
    identityVerified: true,
    paymentId: 'pay_royal_1',
  },
  {
    id: 'TR-2042',
    shop: 'Bluebird Mart',
    buyer: 'Admin B',
    amount: 12600,
    fee: 400,
    status: 'PENDING_SUPER_ADMIN_APPROVAL',
    date: '2026-11-15',
    identityVerified: true,
    paymentId: 'pay_bluebird_2',
  },
];

const statusClasses: Record<string, string> = {
  PAYMENT_VERIFIED: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100',
  PENDING_SUPER_ADMIN_APPROVAL: 'border-amber-500/30 bg-amber-500/10 text-amber-100',
  REJECTED: 'border-rose-500/30 bg-rose-500/10 text-rose-100',
};

export default function PurchaseRequestsPage() {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Purchase request details</p>
        <h2 className="mt-2 text-3xl font-black text-white">Transfer requests requiring approval</h2>
      </section>

      {requests.map((request) => (
        <div key={request.id} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-sm uppercase tracking-[0.2em] text-slate-500">{request.id}</div>
              <div className="mt-2 text-2xl font-bold text-white">{request.shop}</div>
              <div className="mt-1 text-sm text-slate-400">Requested by {request.buyer} on {request.date}</div>
            </div>
            <span className={`rounded-full border px-2 py-1 text-xs font-medium ${statusClasses[request.status]}`}>
              {request.status}
            </span>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Portfolio price</div>
              <div className="mt-2 text-xl font-bold text-white">₹{request.amount.toLocaleString('en-IN')}</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Transfer fee</div>
              <div className="mt-2 text-xl font-bold text-white">₹{request.fee.toLocaleString('en-IN')}</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Buyer identity</div>
              <div className="mt-2 text-xl font-bold text-white">{request.identityVerified ? 'Verified' : 'Pending'}</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Payment</div>
              <div className="mt-2 text-xl font-bold text-white">{request.paymentId}</div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-100">Approve</button>
            <button className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-100">Reject</button>
            <button className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-100">View timeline</button>
          </div>
        </div>
      ))}
    </div>
  );
}

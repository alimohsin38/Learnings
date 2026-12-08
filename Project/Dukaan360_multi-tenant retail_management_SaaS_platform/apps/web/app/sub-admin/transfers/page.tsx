const transferTimeline = [
  { step: '1', title: 'Shop listing', detail: 'Royal Sweets listed for transfer by Super Admin', status: 'Complete', time: '2026-11-16 09:14' },
  { step: '2', title: 'Purchase request', detail: 'Admin B submitted identity-verified purchase request', status: 'Complete', time: '2026-11-16 09:17' },
  { step: '3', title: 'Payment verification', detail: 'Razorpay payment verified with idempotency key', status: 'Complete', time: '2026-11-16 09:18' },
  { step: '4', title: 'Super Admin approval', detail: 'Approval requires audit record and reassignment lock', status: 'Pending', time: 'Awaiting final review' },
  { step: '5', title: 'Shop reassignment', detail: 'Portfolio assignment updates owner with legal data preserved', status: 'Pending', time: 'Next step' },
];

const auditTrail = [
  { action: 'PURCHASE_REQUESTED', actor: 'Admin B', note: 'Buyer identity verified and purchase request created.' },
  { action: 'PAYMENT_VERIFIED', actor: 'SYSTEM', note: 'Verified Razorpay signature and updated payment status.' },
  { action: 'APPROVAL_PENDING', actor: 'SUPER_ADMIN', note: 'Transfer awaits final approval and audit capture.' },
];

export default function TransferHistoryPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Transfer timeline</p>
        <h2 className="mt-2 text-3xl font-black text-white">Royal Sweets transfer flow</h2>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          {transferTimeline.map((item) => (
            <div key={item.step} className="flex gap-4 border-b border-slate-800 py-4 last:border-none last:pb-0 first:pt-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-indigo-500/30 bg-indigo-500/10 text-sm font-bold text-indigo-100">{item.step}</div>
              <div className="flex-1">
                <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                  <div className="font-semibold text-white">{item.title}</div>
                  <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-slate-300">{item.status}</span>
                </div>
                <div className="mt-2 text-sm text-slate-300">{item.detail}</div>
                <div className="mt-2 text-xs text-slate-500">{item.time}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Audit log</p>
          <div className="mt-4 space-y-4">
            {auditTrail.map((entry) => (
              <div key={entry.action} className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
                <div className="text-xs uppercase tracking-[0.18em] text-indigo-200">{entry.action}</div>
                <div className="mt-2 text-sm font-medium text-white">{entry.actor}</div>
                <div className="mt-1 text-sm text-slate-300">{entry.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

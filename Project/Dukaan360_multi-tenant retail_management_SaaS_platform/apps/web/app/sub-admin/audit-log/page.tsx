const auditEntries = [
  { time: '2026-11-16 09:14', action: 'SHOP_LISTED', actor: 'SUPER_ADMIN', details: 'Royal Sweets listed for transfer at a portfolio price of ₹8,000.' },
  { time: '2026-11-16 09:17', action: 'PURCHASE_REQUESTED', actor: 'Admin B', details: 'Buyer identity verified and request recorded.' },
  { time: '2026-11-16 09:18', action: 'PAYMENT_VERIFIED', actor: 'SYSTEM', details: 'Razorpay signature match verified and payment captured.' },
  { time: 'Pending', action: 'SUPER_ADMIN_APPROVAL', actor: 'SUPER_ADMIN', details: 'Final approval required before reassignment and commission activation.' },
];

export default function AuditLogPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Audit log</p>
        <h2 className="mt-2 text-3xl font-black text-white">Transfer audit trail</h2>
      </section>

      <div className="space-y-4">
        {auditEntries.map((entry) => (
          <div key={`${entry.time}-${entry.action}`} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-indigo-200">{entry.action}</div>
                <div className="mt-2 text-lg font-bold text-white">{entry.actor}</div>
              </div>
              <div className="text-xs text-slate-500">{entry.time}</div>
            </div>
            <div className="mt-4 text-sm text-slate-300">{entry.details}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const statements = [
  { period: '2026-11', amount: 100, status: 'Ready for approval', owner: 'Admin B' },
  { period: '2026-10', amount: 100, status: 'Paid', owner: 'Admin A' },
];

export default function CommissionStatementsPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Commission statements</p>
        <h2 className="mt-2 text-3xl font-black text-white">Monthly commission statements</h2>
      </section>

      {statements.map((statement) => (
        <div key={statement.period} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-xl font-bold text-white">{statement.period}</div>
              <div className="mt-1 text-sm text-slate-400">Owner: {statement.owner}</div>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200">{statement.status}</span>
          </div>
          <div className="mt-5 text-2xl font-black text-white">₹{statement.amount}</div>
        </div>
      ))}
    </div>
  );
}

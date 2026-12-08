export default function AccountingPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        {['Cash flow', 'Profit & loss', 'Balance sheet'].map((section) => (
          <div key={section} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-sm text-slate-400">Report</div>
            <div className="mt-3 text-xl font-bold text-white">{section}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

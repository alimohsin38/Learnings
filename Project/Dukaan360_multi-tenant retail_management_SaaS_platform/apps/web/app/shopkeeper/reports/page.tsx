export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        {[
          ['Sales report', '₹2.48L'],
          ['Inventory report', '92% health'],
          ['Expense report', '₹18K'],
        ].map(([title, value]) => (
          <div key={title} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-sm text-slate-400">{title}</div>
            <div className="mt-3 text-2xl font-black text-white">{value}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

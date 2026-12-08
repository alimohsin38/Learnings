export default function SuppliersPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2">
        {['Horizon Supply', 'Urban Traders'].map((supplier) => (
          <div key={supplier} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-xl font-bold text-white">{supplier}</div>
            <div className="mt-2 text-sm text-slate-400">Active partnership</div>
          </div>
        ))}
      </section>
    </div>
  );
}

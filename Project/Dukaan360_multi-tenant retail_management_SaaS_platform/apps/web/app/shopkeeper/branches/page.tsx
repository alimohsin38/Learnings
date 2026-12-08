export default function BranchesPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2">
        {['Bengaluru Main', 'Mysuru Outlet'].map((branch) => (
          <div key={branch} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-xl font-bold text-white">{branch}</div>
            <div className="mt-2 text-sm text-slate-400">Operational branch</div>
          </div>
        ))}
      </section>
    </div>
  );
}

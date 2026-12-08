export default function CategoriesPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        {['Electronics', 'Home Care', 'Stationery'].map((category) => (
          <div key={category} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-sm text-slate-400">Category</div>
            <div className="mt-3 text-xl font-bold text-white">{category}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

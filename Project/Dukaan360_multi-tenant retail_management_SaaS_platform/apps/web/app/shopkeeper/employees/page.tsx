export default function EmployeesPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2">
        {['Aditi', 'Vikram'].map((employee) => (
          <div key={employee} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-xl font-bold text-white">{employee}</div>
            <div className="mt-2 text-sm text-slate-400">Store operations</div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2">
        {[
          ['Rahul', '28 orders', '₹8.4K balance'],
          ['Meera', '19 orders', '₹6.2K balance'],
        ].map(([name, orders, balance]) => (
          <div key={name} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-xl font-bold text-white">{name}</div>
            <div className="mt-2 text-sm text-slate-400">{orders}</div>
            <div className="mt-3 text-lg font-semibold text-white">{balance}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

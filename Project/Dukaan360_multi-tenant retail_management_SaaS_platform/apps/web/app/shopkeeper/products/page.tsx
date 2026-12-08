export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          ['Smart POS Terminal', 'Electronics', '₹24K', '42 in stock'],
          ['Premium Billing Ledger', 'Software', '₹1.9K', '89 in stock'],
        ].map(([name, category, price, stock]) => (
          <div key={name} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-sm text-slate-400">{category}</div>
            <div className="mt-3 text-xl font-bold text-white">{name}</div>
            <div className="mt-3 text-2xl font-black text-white">{price}</div>
            <div className="mt-2 text-sm text-slate-300">{stock}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

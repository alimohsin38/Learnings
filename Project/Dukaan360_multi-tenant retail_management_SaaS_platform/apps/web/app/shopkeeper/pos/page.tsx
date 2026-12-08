export default function ShopkeeperPosPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Point of sale</div>
        <h2 className="mt-2 text-2xl font-bold text-white">POS Billing</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="text-sm text-slate-400">Current cart</div>
            <div className="mt-2 text-xl font-bold text-white">₹2,840.00</div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="text-sm text-slate-400">Items</div>
            <div className="mt-2 text-xl font-bold text-white">4 products</div>
          </div>
        </div>
      </section>
    </div>
  );
}

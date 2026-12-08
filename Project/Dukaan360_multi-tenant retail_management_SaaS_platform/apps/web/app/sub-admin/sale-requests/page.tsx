const saleRequests = [
  {
    shop: 'Green Basket',
    seller: 'Admin A',
    buyer: 'Admin B',
    price: 24000,
    status: 'Awaiting Super Admin approval',
    date: '2026-11-16',
  },
  {
    shop: 'Royal Sweets',
    seller: 'SUPER_ADMIN',
    buyer: 'Admin B',
    price: 8000,
    status: 'Listed for sale',
    date: '2026-11-16',
  },
];

export default function SaleRequestsPage() {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Sub-admin selling</p>
        <h2 className="mt-2 text-3xl font-black text-white">Portfolio sale requests</h2>
      </section>

      {saleRequests.map((request) => (
        <div key={`${request.shop}-${request.date}`} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-xl font-bold text-white">{request.shop}</div>
              <div className="mt-1 text-sm text-slate-400">{request.seller} → {request.buyer}</div>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-xs text-amber-100">{request.status}</span>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-300">
            <span>Proposed sale price</span>
            <span className="text-xl font-bold text-white">₹{request.price.toLocaleString('en-IN')}</span>
          </div>

          <div className="mt-5 flex gap-3">
            <button className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-100">Propose buyer</button>
            <button className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-medium text-slate-100">View approval board</button>
          </div>
        </div>
      ))}
    </div>
  );
}

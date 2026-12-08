const marketplace = [
  {
    shopId: 'royal-sweets',
    shopName: 'Royal Sweets',
    category: 'Food & Catering',
    currentOwner: 'SUPER_ADMIN',
    portfolioPrice: 8000,
    transferFee: 250,
    status: 'Available',
    buyer: 'Admin B',
    protected: true,
  },
  {
    shopId: 'bluebird-mart',
    shopName: 'Bluebird Mart',
    category: 'Electronics',
    currentOwner: 'Admin A',
    portfolioPrice: 12000,
    transferFee: 400,
    status: 'Open transfer',
    buyer: 'Admin B',
    protected: true,
  },
  {
    shopId: 'urban-cart',
    shopName: 'Urban Cart',
    category: 'Fashion',
    currentOwner: 'SUPER_ADMIN',
    portfolioPrice: 6500,
    transferFee: 220,
    status: 'Review',
    buyer: 'Admin A',
    protected: true,
  },
];

export default function MarketplacePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-900 p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-200">Shop Portfolio Marketplace</p>
            <h2 className="mt-2 text-3xl font-black text-white">Approved shops ready for portfolio transfer</h2>
          </div>
          <div className="rounded-full border border-amber-300/30 bg-amber-500/10 px-3 py-1.5 text-sm text-amber-100">
            Super Admin approval required for all transfers
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        {marketplace.map((shop) => (
          <div key={shop.shopId} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/40">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{shop.category}</div>
                <h3 className="mt-3 text-2xl font-bold text-white">{shop.shopName}</h3>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-100">
                {shop.status}
              </span>
            </div>

            <div className="mt-6 grid gap-2 text-sm text-slate-300">
              <div className="flex justify-between"><span>Current owner</span><span className="font-medium text-white">{shop.currentOwner}</span></div>
              <div className="flex justify-between"><span>Portfolio price</span><span className="font-medium text-white">₹{shop.portfolioPrice.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>Transfer fee</span><span className="font-medium text-white">₹{shop.transferFee.toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between"><span>Buyer</span><span className="font-medium text-white">{shop.buyer}</span></div>
            </div>

            <div className="mt-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-100">
              {shop.protected ? 'Legal ownership, GST and historical records remain protected and are not auto-transferred.' : 'Transfer records are standard portfolio assignment only.'}
            </div>

            <div className="mt-5 flex gap-3">
              <button className="flex-1 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-100 transition hover:bg-indigo-500/20">
                Purchase request
              </button>
              <button className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-500">
                Payment verify
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

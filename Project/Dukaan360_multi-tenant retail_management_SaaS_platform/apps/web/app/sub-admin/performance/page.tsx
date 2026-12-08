const metrics = [
  { label: 'Portfolio GMV', value: '₹84.6L', trend: '+12.4%' },
  { label: 'Avg. conversion', value: '18.3%', trend: '+2.1%' },
  { label: 'Commission share', value: '₹2.4L', trend: '+7.9%' },
  { label: 'Service tickets', value: '14', trend: '-3.2%' },
];

export default function ShopPerformancePage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, trend }) => (
          <div key={label} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-sm text-slate-400">{label}</div>
            <div className="mt-4 text-3xl font-black text-white">{value}</div>
            <div className="mt-2 text-xs font-medium text-emerald-200">{trend} vs previous period</div>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="mb-4 text-lg font-semibold text-white">Performance by shop</div>
        <div className="space-y-4">
          {[
            ['Bluebird Mart', '₹2.45L', '9.1%'],
            ['Urban Cart', '₹1.20L', '7.4%'],
            ['Green Basket', '₹1.82L', '8.8%'],
          ].map(([name, revenue, rate]) => (
            <div key={name} className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div>
                <div className="font-medium text-white">{name}</div>
                <div className="text-xs text-slate-400">Revenue</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-white">{revenue}</div>
                <div className="text-xs text-emerald-200">{rate} conversion</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

import Link from 'next/link';
import { ArrowUpRight, Building2, MapPin } from 'lucide-react';

const shops = [
  { id: 'shop-1001', name: 'DEMO - Bluebird Mart', status: 'ACTIVE', city: 'Bengaluru', owner: 'Rohan Mehta', revenue: '₹2.45L' },
  { id: 'shop-1002', name: 'DEMO - Urban Cart', status: 'PENDING', city: 'Hyderabad', owner: 'Sana Iqbal', revenue: '₹1.20L' },
  { id: 'shop-1003', name: 'DEMO - Green Basket', status: 'ON_HOLD', city: 'Mysuru', owner: 'Neha Kapoor', revenue: '₹1.82L' },
];

const statusClasses: Record<string, string> = {
  ACTIVE: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100',
  PENDING: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-100',
  ON_HOLD: 'border-amber-500/30 bg-amber-500/10 text-amber-100',
};

export default function MyShopsPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5"><div className="text-sm text-slate-400">Portfolio shops</div><div className="mt-2 text-3xl font-black text-white">4</div></div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5"><div className="text-sm text-slate-400">Active</div><div className="mt-2 text-3xl font-black text-white">3</div></div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5"><div className="text-sm text-slate-400">Commission due</div><div className="mt-2 text-3xl font-black text-white">₹1.84L</div></div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr><th className="px-4 py-3">Shop</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Revenue</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody>
              {shops.map((shop) => (
                <tr key={shop.id} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4"><div className="font-medium text-white">{shop.name}</div><div className="mt-1 flex items-center gap-2 text-xs text-slate-400"><MapPin className="h-3 w-3" /> {shop.city}</div></td>
                  <td className="px-4 py-4">{shop.owner}</td>
                  <td className="px-4 py-4"><span className={`rounded-full border px-2 py-1 text-xs ${statusClasses[shop.status]}`}>{shop.status}</span></td>
                  <td className="px-4 py-4">{shop.revenue}</td>
                  <td className="px-4 py-4"><Link href={`/sub-admin/shops/${shop.id}`} className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"><Building2 className="h-3.5 w-3.5" />Open<ArrowUpRight className="h-3 w-3" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

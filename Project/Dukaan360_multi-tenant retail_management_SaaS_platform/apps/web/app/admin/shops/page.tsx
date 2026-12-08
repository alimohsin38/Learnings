import Link from 'next/link';
import { ArrowUpRight, Building2, DollarSign, MapPin, ShieldCheck, Users } from 'lucide-react';

const shops = [
  { id: 'shop-1001', name: 'DEMO - Bluebird Mart', owner: 'Rohan Mehta', status: 'ACTIVE', assigned: 'Aarav Nair', revenue: '₹2.45L', city: 'Bengaluru', isDemo: true },
  { id: 'shop-1002', name: 'DEMO - Urban Cart', owner: 'Sana Iqbal', status: 'PENDING', assigned: 'Not assigned', revenue: '₹0', city: 'Hyderabad', isDemo: true },
  { id: 'shop-1003', name: 'DEMO - Green Basket', owner: 'Neha Kapoor', status: 'SUSPENDED', assigned: 'Priya Shah', revenue: '₹1.82L', city: 'Mysuru', isDemo: true },
  { id: 'shop-1004', name: 'DEMO - Lotus Corner', owner: 'Vikram Reddy', status: 'ON_HOLD', assigned: 'Rahul Das', revenue: '₹2.1L', city: 'Chennai', isDemo: true },
];

const statusClasses: Record<string, string> = {
  ACTIVE: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100',
  PENDING: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-100',
  SUSPENDED: 'border-rose-500/30 bg-rose-500/10 text-rose-100',
  ON_HOLD: 'border-amber-500/30 bg-amber-500/10 text-amber-100',
};

export default function ShopsPage() {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Total shops</div>
          <div className="mt-2 text-3xl font-black text-white">128</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Active</div>
          <div className="mt-2 text-3xl font-black text-white">92</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Pending</div>
          <div className="mt-2 text-3xl font-black text-white">21</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Suspended</div>
          <div className="mt-2 text-3xl font-black text-white">7</div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-4 py-3">Shop</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assigned sub-admin</th>
                <th className="px-4 py-3">Revenue</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {shops.map((shop) => (
                <tr key={shop.id} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">
                    <div className="font-medium text-white">{shop.name}</div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-400"><MapPin className="h-3 w-3" /> {shop.city}</div>
                  </td>
                  <td className="px-4 py-4">{shop.owner}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-2 py-1 text-xs ${statusClasses[shop.status]}`}>{shop.status}</span>
                  </td>
                  <td className="px-4 py-4">{shop.assigned}</td>
                  <td className="px-4 py-4">{shop.revenue}</td>
                  <td className="px-4 py-4">
                    <Link href={`/admin/shops/${shop.id}`} className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100">
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-2 text-slate-400"><Building2 className="h-4 w-4" /> Shop portfolio</div>
          <div className="mt-3 text-2xl font-bold text-white">12 portfolio shops</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-2 text-slate-400"><DollarSign className="h-4 w-4" /> Revenue</div>
          <div className="mt-3 text-2xl font-bold text-white">₹18.4L / month</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-2 text-slate-400"><Users className="h-4 w-4" /> Active sub-admins</div>
          <div className="mt-3 text-2xl font-bold text-white">8 assigned</div>
        </div>
      </section>

      <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
        <div className="flex items-center gap-2 font-medium"><ShieldCheck className="h-4 w-4" /> DEMO-only status</div>
        <p className="mt-2 text-emerald-50/80">The shop list below is representative sample data used to mock the Super Admin experience and is not live business data.</p>
      </div>
    </div>
  );
}

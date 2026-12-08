export default function SubAdminProfilePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-400 text-xl font-bold text-white">AN</div>
          <div>
            <div className="text-2xl font-bold text-white">DEMO - Aarav Nair</div>
            <div className="text-sm text-slate-400">Sub-admin · Bengaluru</div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Email</div>
          <div className="mt-2 text-lg font-semibold text-white">aarav@demo.dukaan360.com</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Phone</div>
          <div className="mt-2 text-lg font-semibold text-white">+91 90000 12345</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Portfolio status</div>
          <div className="mt-2 text-lg font-semibold text-white">Active</div>
        </div>
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Sub-admin since</div>
          <div className="mt-2 text-lg font-semibold text-white">2026-05-14</div>
        </div>
      </section>
    </div>
  );
}

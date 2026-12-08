export default function ReassignmentPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Shop reassignment</p>
        <h2 className="mt-2 text-3xl font-black text-white">Royal Sweets transfer to Admin B</h2>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Current portfolio</div>
          <div className="mt-3 text-2xl font-bold text-white">SUPER_ADMIN</div>
          <div className="mt-2 text-sm text-slate-300">Portfolio price: ₹8,000</div>
          <div className="mt-2 text-sm text-slate-300">Transfer fee: ₹250</div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="text-sm text-slate-400">Destination owner</div>
          <div className="mt-3 text-2xl font-bold text-white">Admin B</div>
          <div className="mt-2 text-sm text-slate-300">Owner identity verified</div>
          <div className="mt-2 text-sm text-slate-300">Commission eligibility: active after approval</div>
        </div>
      </div>

      <div className="rounded-3xl border border-amber-500/20 bg-amber-500/5 p-5 text-sm text-amber-100">
        Legal ownership, GST registration and historical financial records remain protected and are not auto-transferred. Only the portfolio assignment and commission rights are updated after Super Admin approval.
      </div>
    </div>
  );
}

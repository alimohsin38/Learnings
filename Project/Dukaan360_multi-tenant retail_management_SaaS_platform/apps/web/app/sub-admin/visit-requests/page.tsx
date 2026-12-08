export default function VisitRequestsPage() {
  return (
    <div className="space-y-4">
      {[
        ['Green Basket', '2026-11-18', 'Operational review', 'PENDING', 'Aarav Nair'],
      ].map(([shop, date, type, status, assignee]) => (
        <div key={shop} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-medium text-white">{shop}</div>
              <div className="mt-1 text-sm text-slate-400">{type}</div>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-1 text-xs">{status}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
            <span>{date}</span>
            <span>{assignee}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

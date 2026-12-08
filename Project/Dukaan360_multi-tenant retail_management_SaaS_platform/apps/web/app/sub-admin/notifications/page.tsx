export default function NotificationsPage() {
  return (
    <div className="space-y-4">
      {[
        ['Commission payout updated', 'Next payout scheduled for 25 Nov 2026', '2026-11-16', false],
        ['Shop visit confirmed', 'Green Basket visit request approved', '2026-11-15', true],
      ].map(([title, detail, created, read]) => (
        <div key={`${title}-${created}`} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="font-medium text-white">{title}</div>
            <span className={`rounded-full px-2 py-1 text-[10px] ${read ? 'bg-slate-700 text-slate-200' : 'bg-emerald-500/10 text-emerald-200'}`}>{read ? 'Read' : 'New'}</span>
          </div>
          <div className="mt-2 text-sm text-slate-400">{detail}</div>
          <div className="mt-3 text-[11px] uppercase tracking-[0.2em] text-slate-500">{created}</div>
        </div>
      ))}
    </div>
  );
}

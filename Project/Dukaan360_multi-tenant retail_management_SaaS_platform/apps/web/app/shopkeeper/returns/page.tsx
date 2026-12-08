export default function ReturnsPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="text-lg font-semibold text-white">Return requests</div>
        <div className="mt-4 space-y-3">
          {['Order #221 — damaged product', 'Order #189 — size mismatch'].map((item) => (
            <div key={item} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-200">{item}</div>
          ))}
        </div>
      </section>
    </div>
  );
}

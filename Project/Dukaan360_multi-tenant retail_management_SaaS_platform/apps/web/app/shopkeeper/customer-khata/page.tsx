export default function CustomerKhataPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="text-lg font-semibold text-white">Customer Khata</div>
        <div className="mt-4 space-y-3">
          {['Rahul — ₹8.4K due', 'Meera — ₹6.2K due'].map((item) => (
            <div key={item} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-200">{item}</div>
          ))}
        </div>
      </section>
    </div>
  );
}

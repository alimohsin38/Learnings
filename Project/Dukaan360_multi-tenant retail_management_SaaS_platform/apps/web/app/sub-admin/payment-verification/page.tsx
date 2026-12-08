export default function PaymentVerificationPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Payment verification</p>
        <h2 className="mt-2 text-3xl font-black text-white">Verify transfer payment before reassignment</h2>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="grid gap-4 text-sm text-slate-300">
            <div className="flex justify-between border-b border-slate-800 pb-3"><span>Shop</span><span className="font-medium text-white">Royal Sweets</span></div>
            <div className="flex justify-between border-b border-slate-800 pb-3"><span>Portfolio price</span><span className="font-medium text-white">₹8,000</span></div>
            <div className="flex justify-between border-b border-slate-800 pb-3"><span>Transfer fee</span><span className="font-medium text-white">₹250</span></div>
            <div className="flex justify-between border-b border-slate-800 pb-3"><span>Payment gateway</span><span className="font-medium text-white">Razorpay</span></div>
            <div className="flex justify-between border-b border-slate-800 pb-3"><span>Order ID</span><span className="font-medium text-white">order_royal_143</span></div>
            <div className="flex justify-between"><span>Signature status</span><span className="font-medium text-emerald-300">valid-signature</span></div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            Verified payment captured. The transfer remains pending Super Admin reassignment.
          </div>
          <div className="mt-4 space-y-3">
            <button className="w-full rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-100">Verify payment</button>
            <button className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-100">Cancel request</button>
          </div>
        </div>
      </div>
    </div>
  );
}

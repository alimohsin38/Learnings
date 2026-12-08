export default function CommissionHistoryPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr><th className="px-4 py-3">Shop</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Reason</th></tr></thead>
            <tbody>
              {[
                ['Bluebird Mart', '₹18.4K', 'PAID', '2026-11-12', 'Monthly commission'],
                ['Green Basket', '₹12.8K', 'PENDING', '2026-11-16', 'Performance bonus'],
                ['Urban Cart', '₹9.6K', 'REVIEW', '2026-11-10', 'Referral adjustment'],
              ].map(([shop, amount, status, date, reason]) => (
                <tr key={shop} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">{shop}</td>
                  <td className="px-4 py-4">{amount}</td>
                  <td className="px-4 py-4"><span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-1 text-xs">{status}</span></td>
                  <td className="px-4 py-4">{date}</td>
                  <td className="px-4 py-4">{reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

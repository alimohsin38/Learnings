export default function PayoutHistoryPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr><th className="px-4 py-3">Payout ID</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Method</th></tr></thead>
            <tbody>
              {[
                ['PAYOUT-101', '₹32K', 'PAID', '2026-11-12', 'UPI'],
                ['PAYOUT-102', '₹18.4K', 'PROCESSING', '2026-11-16', 'Bank transfer'],
              ].map(([id, amount, status, date, method]) => (
                <tr key={id} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">{id}</td>
                  <td className="px-4 py-4">{amount}</td>
                  <td className="px-4 py-4"><span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-1 text-xs">{status}</span></td>
                  <td className="px-4 py-4">{date}</td>
                  <td className="px-4 py-4">{method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

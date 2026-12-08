export default function PaymentHistoryPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr><th className="px-4 py-3">Ref</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Amount</th></tr></thead>
            <tbody>
              {[['TXN-101', 'Subscription', '₹2,499'], ['TXN-104', 'Invoice', '₹12,200']].map(([ref, type, amount]) => (
                <tr key={ref} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">{ref}</td>
                  <td className="px-4 py-4">{type}</td>
                  <td className="px-4 py-4">{amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

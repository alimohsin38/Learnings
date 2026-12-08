export default function SalesPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr><th className="px-4 py-3">Bill</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Amount</th></tr></thead>
            <tbody>
              {[['BILL-221', 'Rahul', '₹2,840'], ['BILL-222', 'Meera', '₹1,760']].map(([bill, customer, amount]) => (
                <tr key={bill} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">{bill}</td>
                  <td className="px-4 py-4">{customer}</td>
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

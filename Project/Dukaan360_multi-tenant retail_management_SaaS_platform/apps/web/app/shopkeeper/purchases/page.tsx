export default function PurchasesPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr><th className="px-4 py-3">Supplier</th><th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Amount</th></tr></thead>
            <tbody>
              {[['Horizon Supply', 'INV-204', '₹18.4K'], ['Urban Traders', 'INV-213', '₹9.8K']].map(([supplier, invoice, amount]) => (
                <tr key={invoice} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">{supplier}</td>
                  <td className="px-4 py-4">{invoice}</td>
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

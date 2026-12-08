export default function ExpensesPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr><th className="px-4 py-3">Expense</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Category</th></tr></thead>
            <tbody>
              {[['Electricity', '₹3.2K', 'Utilities'], ['Packaging', '₹1.8K', 'Operations']].map(([expense, amount, category]) => (
                <tr key={expense} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">{expense}</td>
                  <td className="px-4 py-4">{amount}</td>
                  <td className="px-4 py-4">{category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

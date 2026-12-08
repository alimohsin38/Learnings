export default function InventoryPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400"><tr><th className="px-4 py-3">Item</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody>
              {[
                ['Smart labels', '92', 'Healthy'],
                ['Thermal printer rolls', '18', 'Low stock'],
              ].map(([item, stock, status]) => (
                <tr key={item} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">{item}</td>
                  <td className="px-4 py-4">{stock}</td>
                  <td className="px-4 py-4"><span className="rounded-full border border-slate-700 bg-slate-950 px-2 py-1 text-xs">{status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

const rules = [
  { title: 'Default commission', value: '₹100 per eligible paid subscription month per shop' },
  { title: 'Trial policy', value: 'No commission during the two-month free trial.' },
  { title: 'Unpaid periods', value: 'No commission for unpaid or expired coverage.' },
  { title: 'Transfer attribution', value: 'Previous Sub-Admin retains prior commission; current owner receives future eligible periods.' },
  { title: 'Super Admin control', value: 'Commission amount, duration, frequency, eligibility and payouts are managed centrally.' },
  { title: 'Adjustments', value: 'Refunds, chargebacks and manual adjustments are deducted from the eligible payout.' },
];

export default function CommissionRulesPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Commission rules</p>
        <h2 className="mt-2 text-3xl font-black text-white">Dukaan360 commission policy</h2>
      </section>

      <section className="space-y-4">
        {rules.map((rule) => (
          <div key={rule.title} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="text-sm uppercase tracking-[0.2em] text-slate-500">{rule.title}</div>
            <div className="mt-3 text-lg font-medium text-white">{rule.value}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

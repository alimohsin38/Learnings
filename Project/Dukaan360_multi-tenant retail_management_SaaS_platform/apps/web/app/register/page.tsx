'use client';

import { useMemo, useState } from 'react';

const applicantOptions = [
  { value: 'SHOPKEEPER', label: 'Shopkeeper Registration' },
  { value: 'SUB_ADMIN', label: 'Sub-Admin Registration' },
];

const baseFields: Record<string, { label: string; name: string; type: 'text' | 'email' | 'textarea' | 'select'; options?: string[] }[]> = {
  SHOPKEEPER: [
    { label: 'Business name', name: 'businessName', type: 'text' },
    { label: 'Owner name', name: 'ownerName', type: 'text' },
    { label: 'Mobile', name: 'mobile', type: 'text' },
    { label: 'Email', name: 'email', type: 'email' },
    { label: 'Business category', name: 'businessCategory', type: 'select', options: ['Electronics', 'Fashion', 'Groceries', 'Home & Decor', 'Pharmacy'] },
    { label: 'Shop address', name: 'address', type: 'textarea' },
    { label: 'State', name: 'state', type: 'text' },
    { label: 'City', name: 'city', type: 'text' },
    { label: 'PIN', name: 'pin', type: 'text' },
    { label: 'GST registration status', name: 'gstRegistrationStatus', type: 'select', options: ['REGISTERED', 'NOT_REGISTERED', 'NOT_APPLICABLE'] },
    { label: 'GSTIN', name: 'gstin', type: 'text' },
  ],
  SUB_ADMIN: [
    { label: 'Full name', name: 'fullName', type: 'text' },
    { label: 'Mobile', name: 'mobile', type: 'text' },
    { label: 'Email', name: 'email', type: 'email' },
    { label: 'Address', name: 'address', type: 'textarea' },
    { label: 'State', name: 'state', type: 'text' },
    { label: 'City', name: 'city', type: 'text' },
    { label: 'PIN', name: 'pin', type: 'text' },
    { label: 'Payout onboarding info', name: 'payoutInfo', type: 'textarea' },
  ],
};

export default function RegisterPage() {
  const [applicantType, setApplicantType] = useState('SHOPKEEPER');
  const [status, setStatus] = useState<'idle' | 'submitted'>('idle');

  const fields = useMemo(() => baseFields[applicantType], [applicantType]);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-50">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-indigo-300">Dukaan360</p>
            <h1 className="mt-2 text-2xl font-bold">Registration & approval center</h1>
          </div>
          <div className="rounded-full border border-indigo-500/50 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200">
            Super Admin approval required
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Applicant type</h2>
            <div className="mt-4 space-y-3">
              {applicantOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setApplicantType(option.value)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    applicantType === option.value
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-100'
                      : 'border-slate-700 bg-slate-950/70 text-slate-300'
                  }`}
                >
                  <div className="font-medium">{option.label}</div>
                  <div className="mt-1 text-xs text-slate-400">
                    {option.value === 'SHOPKEEPER'
                      ? 'Business onboarding + approval + free trial'
                      : 'Sub-admin onboarding + review'}
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
              <div className="font-semibold">Approval rule</div>
              <p className="mt-2 text-amber-50/80">
                Newly approved shops are initially owned by the Super Admin portfolio and start a two-month free trial.
              </p>
            </div>
          </aside>

          <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Application form</p>
                <h2 className="mt-2 text-xl font-semibold">
                  {applicantOptions.find((item) => item.value === applicantType)?.label}
                </h2>
              </div>
              <div className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                {applicantType === 'SHOPKEEPER' ? 'Business onboarding' : 'Admin onboarding'}
              </div>
            </div>

            <form className="grid gap-5 md:grid-cols-2">
              {fields.map((field) => (
                <label key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                  <span className="mb-2 block text-sm text-slate-300">{field.label}</span>
                  {field.type === 'textarea' ? (
                    <textarea
                      rows={4}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                    />
                  ) : field.type === 'select' ? (
                    <select className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-400 focus:outline-none">
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none"
                    />
                  )}
                </label>
              ))}

              <div className="md:col-span-2 flex items-center justify-between border-t border-slate-800 pt-5">
                <div className="text-xs text-slate-400">Required documents: GST proof, identity proof, support docs, shop photos</div>
                <button
                  type="button"
                  onClick={() => setStatus('submitted')}
                  className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
                >
                  Submit application
                </button>
              </div>

              {status === 'submitted' && (
                <div className="md:col-span-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                  Application submitted successfully. Super Admin approval is required before activation.
                </div>
              )}
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}

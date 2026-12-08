'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, FileText, Search, ShieldAlert, SlidersHorizontal } from 'lucide-react';

type Status = 'SUBMITTED' | 'UNDER_REVIEW' | 'ADDITIONAL_INFORMATION_REQUIRED';

type RegistrationRow = {
  id: string;
  applicant: string;
  type: 'SHOPKEEPER' | 'SUB_ADMIN';
  status: Status;
  location: string;
  requestedAt: string;
};

const seedRows: RegistrationRow[] = [
  { id: 'REG-1042', applicant: 'DEMO - Northwind Retail', type: 'SHOPKEEPER', status: 'SUBMITTED', location: 'Bengaluru', requestedAt: '2026-11-14' },
  { id: 'REG-1045', applicant: 'DEMO - Aisha Khan', type: 'SHOPKEEPER', status: 'UNDER_REVIEW', location: 'Hyderabad', requestedAt: '2026-11-15' },
  { id: 'REG-1048', applicant: 'DEMO - Nina James', type: 'SUB_ADMIN', status: 'ADDITIONAL_INFORMATION_REQUIRED', location: 'Mysuru', requestedAt: '2026-11-16' },
  { id: 'REG-1052', applicant: 'DEMO - City Basket', type: 'SHOPKEEPER', status: 'SUBMITTED', location: 'Chennai', requestedAt: '2026-11-17' },
];

const statusClasses: Record<Status, string> = {
  SUBMITTED: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100',
  UNDER_REVIEW: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-100',
  ADDITIONAL_INFORMATION_REQUIRED: 'border-amber-500/30 bg-amber-500/10 text-amber-100',
};

export default function ApprovalsPage() {
  const [rows, setRows] = useState(seedRows);
  const [search, setSearch] = useState('');

  const filteredRows = useMemo(() => {
    const value = search.trim().toLowerCase();
    if (!value) return rows;
    return rows.filter((row) => `${row.applicant} ${row.id}`.toLowerCase().includes(value));
  }, [rows, search]);

  const handleStatusChange = (id: string, nextStatus: Status) => {
    setRows((currentRows) => currentRows.map((row) => (row.id === id ? { ...row, status: nextStatus } : row)));
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Approval queue</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Registration review dashboard</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search applicant"
                className="w-full rounded-full border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none lg:w-64"
              />
            </div>
            <button className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-400">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Requested</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id} className="border-t border-slate-800 text-slate-200">
                  <td className="px-4 py-4">
                    <div className="font-medium text-white">{row.applicant}</div>
                    <div className="text-xs text-slate-400">{row.id}</div>
                  </td>
                  <td className="px-4 py-4">{row.type}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-2 py-1 text-xs ${statusClasses[row.status]}`}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">{row.location}</td>
                  <td className="px-4 py-4">{row.requestedAt}</td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleStatusChange(row.id, 'UNDER_REVIEW')}
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => handleStatusChange(row.id, 'ADDITIONAL_INFORMATION_REQUIRED')}
                        className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-100"
                      >
                        Request info
                      </button>
                      <button
                        onClick={() => handleStatusChange(row.id, 'SUBMITTED')}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-100"
                      >
                        Approve
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-300"><CheckCircle2 className="h-4 w-4" /></div>
            <div>
              <div className="text-sm text-slate-400">Approved this week</div>
              <div className="mt-1 text-2xl font-bold text-white">18</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-300"><FileText className="h-4 w-4" /></div>
            <div>
              <div className="text-sm text-slate-400">Under review</div>
              <div className="mt-1 text-2xl font-bold text-white">9</div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-500/10 p-2 text-amber-300"><ShieldAlert className="h-4 w-4" /></div>
            <div>
              <div className="text-sm text-slate-400">Needs follow-up</div>
              <div className="mt-1 text-2xl font-bold text-white">7</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

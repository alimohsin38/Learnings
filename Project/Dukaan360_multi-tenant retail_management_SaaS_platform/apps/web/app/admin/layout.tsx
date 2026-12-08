import Link from 'next/link';
import {
  ArrowUpRight,
  Bell,
  Briefcase,
  Building2,
  FileCheck2,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from 'lucide-react';

const navItems = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Registration requests', href: '/admin/approvals', icon: FileCheck2 },
  { label: 'Portfolio transfers', href: '/admin/portfolio-transfers', icon: Building2 },
  { label: 'Shops', href: '/admin/shops', icon: Building2 },
  { label: 'Sub-admins', href: '/admin/sub-admins', icon: Users },
  { label: 'Compliance', href: '/admin/compliance', icon: ShieldCheck },
] as const;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 border-r border-slate-800 bg-slate-950/80 p-5 lg:block">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500 font-black text-white">D</div>
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-indigo-300">Dukaan360</div>
              <div className="text-sm text-slate-400">Super Admin</div>
            </div>
          </div>

          <nav className="mt-6 space-y-2">
            {navItems.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center justify-between rounded-2xl border border-transparent px-3 py-2.5 text-sm text-slate-300 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
              </Link>
            ))}
          </nav>

          <div className="mt-8 rounded-3xl border border-indigo-500/30 bg-indigo-500/10 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-200">
              <Briefcase className="h-4 w-4" />
              Portfolio ownership
            </div>
            <p className="mt-3 text-2xl font-bold text-white">12 shops</p>
            <p className="mt-1 text-xs text-indigo-100/70">DEMO - Super Admin portfolio</p>
          </div>
        </aside>

        <main className="flex-1">
          <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
            <div className="flex items-center justify-between px-5 py-4 md:px-8">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Operations center</p>
                <h1 className="mt-1 text-xl font-bold text-white md:text-2xl">Dukaan360 Super Admin Portal</h1>
              </div>

              <div className="flex items-center gap-3">
                <button className="rounded-full border border-slate-700 bg-slate-900 p-2.5 text-slate-200 transition hover:border-slate-500">
                  <Bell className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-3 rounded-full border border-slate-700 bg-slate-900 px-3 py-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 text-xs font-bold text-white">
                    SA
                  </div>
                  <div className="hidden text-left md:block">
                    <div className="text-sm font-medium text-white">Super Admin</div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Portfolio control</div>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="p-5 md:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

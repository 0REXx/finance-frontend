'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, CreditCard, Home, PieChart, Target } from 'lucide-react';
import { useAppState } from '@/providers/AppStateProvider';

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useAppState();

  const navItems = [
    { href: '/', label: t.dashboard, icon: Home },
    { href: '/analytics', label: t.analytics, icon: BarChart3 },
    { href: '/transactions', label: t.transactions, icon: CreditCard },
    { href: '/budget', label: t.budget, icon: PieChart },
    { href: '/goals', label: t.goals, icon: Target },
  ];

  return (
    <>
      <aside className="hidden min-h-screen w-72 flex-col border-r border-slate-800 bg-slate-950 px-6 py-8 text-slate-100 lg:flex">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">{t.appTitle}</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">
            Money<span className="text-brand-500">Pilot</span>
          </h1>
        </div>

        <nav className="flex flex-col gap-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={[
                  'flex items-center gap-3 rounded-xl px-4 py-3 transition-colors',
                  isActive ? 'bg-brand-600 text-white shadow-panel' : 'text-slate-300 hover:bg-slate-900 hover:text-white',
                ].join(' ')}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

      </aside>

      <nav className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 py-2 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={[
                  'flex min-h-[64px] flex-col items-center justify-center rounded-2xl px-2 py-2 text-[11px] font-medium transition-all',
                  isActive ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')}
              >
                <Icon size={18} />
                <span className="mt-1 max-w-full truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

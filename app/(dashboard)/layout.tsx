'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAppState } from '@/providers/AppStateProvider';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { currentUser, hydrated } = useAppState();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) {
      router.replace('/login');
    }
  }, [currentUser, hydrated, router, pathname]);

  if (!hydrated || !currentUser) {
    return (
      <div className="flex min-h-screen bg-slate-50">
        <div className="hidden w-72 bg-slate-950 lg:block" />
        <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
          <Skeleton className="h-16 w-full rounded-3xl" />
          <Skeleton className="h-40 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        <Header />
        <main className="animate-enter p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

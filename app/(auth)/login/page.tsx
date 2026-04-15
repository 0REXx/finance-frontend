'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAppState } from '@/providers/AppStateProvider';

const highlights = [
  'Track spending and income in one place',
  'Plan monthly budgets with clear limits',
  'Follow savings goals with live progress',
];

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, hydrated, login } = useAppState();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace('/');
    }
  }, [currentUser, hydrated, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await login({ email, password });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success('Signed in successfully.');
    router.push('/');
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-panel lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.35),transparent_30%),linear-gradient(180deg,#020617_0%,#0f172a_100%)]" />
          <div className="relative">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Finance Dashboard</p>
            <h1 className="mt-6 max-w-md text-5xl font-semibold leading-tight">
              Money<span className="text-brand-500">Pilot</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">
              A cleaner way to keep your spending, goals, and monthly plan moving in the right direction.
            </p>
          </div>

          <div className="relative space-y-4">
            {highlights.map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur">
                <CheckCircle2 size={18} className="mt-0.5 text-emerald-400" />
                <p className="text-sm leading-6 text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center p-5 sm:p-8 lg:p-12">
          <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md">
            <div className="lg:hidden">
              <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Finance Dashboard</p>
              <h1 className="mt-4 text-3xl font-semibold text-slate-950">Sign in</h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">Sign in to manage transactions, budgets, and financial goals.</p>
            </div>

            <div className="hidden lg:block">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Welcome back</p>
              <h2 className="mt-4 text-4xl font-semibold text-slate-950">Sign in</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">Pick up where you left off and keep your finances organized.</p>
            </div>

            <div className="mt-8 space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white" placeholder="you@example.com" />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white" placeholder="Enter your password" />
              </label>
            </div>

            <button type="submit" className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-slate-800">
              Sign in
              <ArrowRight size={16} />
            </button>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
              New here?{' '}
              <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
                Create account
              </Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

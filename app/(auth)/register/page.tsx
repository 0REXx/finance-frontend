'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAppState } from '@/providers/AppStateProvider';

const perks = [
  'Start with a clean account and real database-backed data',
  'Choose your language and currency in settings later',
  'Build budgets, goals, and transactions at your own pace',
];

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAppState();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await register({ name, email, password });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success('Account created.');
    router.push('/');
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-panel lg:grid-cols-[0.95fr_1.05fr]">
        <section className="flex items-center p-5 sm:p-8 lg:p-12">
          <form onSubmit={handleSubmit} className="mx-auto w-full max-w-md">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Finance Dashboard</p>
            <h1 className="mt-4 text-3xl font-semibold text-slate-950 lg:text-4xl">Create account</h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">Create an account to start tracking your money with a clean, personal workspace.</p>

            <div className="mt-8 space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Name</span>
                <input value={name} onChange={(event) => setName(event.target.value)} type="text" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white" placeholder="Alex" />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white" placeholder="you@example.com" />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white" placeholder="Create a password" />
              </label>
            </div>

            <button type="submit" className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-slate-800">
              Create account
              <ArrowRight size={16} />
            </button>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
                Sign in
              </Link>
            </div>
          </form>
        </section>

        <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.28),transparent_28%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.28),transparent_30%),linear-gradient(180deg,#020617_0%,#111827_100%)]" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs uppercase tracking-[0.2em] text-slate-300">
              <Sparkles size={14} />
              New start
            </div>
            <h2 className="mt-6 max-w-md text-5xl font-semibold leading-tight">
              Your money, finally <span className="text-brand-500">organized</span>.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">
              Create your account and start with a fresh dashboard that grows as your real transactions, budgets, and goals are added.
            </p>
          </div>

          <div className="relative space-y-4">
            {perks.map((item, index) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Step 0{index + 1}</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

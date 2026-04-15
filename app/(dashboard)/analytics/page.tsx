'use client';

import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Filter, TrendingDown, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageShell } from '@/components/ui/PageShell';
import { api } from '@/lib/api';
import { formatCurrency } from '@/lib/formatters';
import { useAppState } from '@/providers/AppStateProvider';

type PeriodFilter = '30d' | '90d' | '12m' | 'all';
type TypeFilter = 'all' | 'income' | 'expense';

type AnalyticsResponse = {
  summary: {
    income: number;
    expenses: number;
    net: number;
    averageTransaction: number;
    transactionsCount: number;
  };
  monthlyBuckets: Array<{
    key: string;
    label: string;
    income: number;
    expenses: number;
  }>;
  categoryBreakdown: Array<{
    id: string;
    name: string;
    spent: number;
  }>;
  topCategory: {
    id: string;
    name: string;
    spent: number;
  } | null;
  goalSummary: Array<{
    id: string;
    title: string;
    progress: number;
    targetAmount: number;
    currentAmount: number;
  }>;
};

const periodValues: PeriodFilter[] = ['30d', '90d', '12m', 'all'];

export default function AnalyticsPage() {
  const { currentUser, categories, goals, currency, language, t } = useAppState();
  const [period, setPeriod] = useState<PeriodFilter>('90d');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    const loadAnalytics = async () => {
      setIsLoading(true);
      try {
        const response = await api.get<AnalyticsResponse>('/analytics', {
          params: {
            userId: currentUser.id,
            period,
            type: typeFilter,
            categoryId: categoryFilter,
          },
        });

        setAnalytics(response.data);
      } catch (error) {
        console.error('Failed to load analytics', error);
        setAnalytics(null);
      } finally {
        setIsLoading(false);
      }
    };

    void loadAnalytics();
  }, [categoryFilter, currentUser, period, typeFilter]);

  const periodLabels: Record<PeriodFilter, string> = {
    '30d': t.period30d,
    '90d': t.period90d,
    '12m': t.period12m,
    all: t.periodAll,
  };

  const maxMonthlyValue = useMemo(() => {
    if (!analytics) return 1;
    return Math.max(...analytics.monthlyBuckets.flatMap((bucket) => [bucket.income, bucket.expenses]), 1);
  }, [analytics]);

  const maxCategoryValue = useMemo(() => {
    if (!analytics) return 1;
    return Math.max(...analytics.categoryBreakdown.map((item) => item.spent), 1);
  }, [analytics]);

  const hasAnalyticsData = (analytics?.summary.transactionsCount ?? 0) > 0;

  return (
    <PageShell title={t.analytics} description={t.analyticsDesc}>
      <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-panel sm:p-6 xl:grid-cols-[1fr_auto_auto] xl:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-slate-500">{t.analyticsBreakdown}</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950 sm:text-2xl">{t.analyticsHeroTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{t.analyticsBreakdownDesc}</p>
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">{t.typeFilter}</span>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as TypeFilter)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500">
            <option value="all">{t.allTypes}</option>
            <option value="income">{t.incomeType}</option>
            <option value="expense">{t.expense}</option>
          </select>
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-700">{t.categoryFilter}</span>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500">
            <option value="all">{t.allCategories}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {periodValues.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setPeriod(value)}
            className={[
              'rounded-2xl border px-4 py-2.5 text-sm font-medium transition-colors',
              period === value ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
            ].join(' ')}
          >
            {periodLabels[value]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-panel">
          Loading analytics...
        </div>
      ) : null}

      {!isLoading && !hasAnalyticsData ? (
        <EmptyState title={t.analytics} description={t.noTransactionsDesc} />
      ) : null}

      {analytics && hasAnalyticsData ? (
        <>
          <div className="grid gap-4 sm:gap-5 xl:grid-cols-4">
            <Card title={t.monthlyIncome} value={formatCurrency(analytics.summary.income, language, currency)} description={periodLabels[period]} />
            <Card title={t.monthlyExpenses} value={formatCurrency(analytics.summary.expenses, language, currency)} description={periodLabels[period]} />
            <Card title={t.averageTransaction} value={formatCurrency(analytics.summary.averageTransaction, language, currency)} description={`${analytics.summary.transactionsCount} ${t.transactions.toLowerCase()}`} />
            <Card title={t.topCategory} value={analytics.topCategory?.name ?? '—'} description={analytics.topCategory ? formatCurrency(analytics.topCategory.spent, language, currency) : t.noCategoryData} />
          </div>

          <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <Card title={t.netTrend} description={t.monthlyBalanceFlow}>
              <div className="space-y-4">
                {analytics.monthlyBuckets.map((bucket) => (
                  <div key={bucket.key} className="rounded-2xl bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-slate-900">{bucket.label}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Filter size={14} />
                        <span>{periodLabels[period]}</span>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3">
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                          <span>{t.income}</span>
                          <span>{formatCurrency(bucket.income, language, currency)}</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(bucket.income / maxMonthlyValue) * 100}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                          <span>{t.expenses}</span>
                          <span>{formatCurrency(bucket.expenses, language, currency)}</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-rose-500" style={{ width: `${(bucket.expenses / maxMonthlyValue) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card title={t.spendingByCategory} description={t.topCategoryDesc}>
              <div className="space-y-3">
                {analytics.categoryBreakdown.length > 0 ? (
                  analytics.categoryBreakdown.slice(0, 6).map((category, index) => (
                    <div key={category.id} className="rounded-2xl bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{category.name}</p>
                          <p className="mt-1 text-xs text-slate-500">#{index + 1}</p>
                        </div>
                        <span className="text-sm font-semibold text-slate-900">{formatCurrency(category.spent, language, currency)}</span>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${(category.spent / maxCategoryValue) * 100}%` }} />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{t.noCategoryData}</div>
                )}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
            <Card title={t.topCategory} description={t.topCategoryDesc}>
              {analytics.topCategory ? (
                <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{t.topCategory}</p>
                      <p className="mt-1 text-xl font-semibold text-slate-900">{analytics.topCategory.name}</p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
                      <BarChart3 size={18} />
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-slate-600">{formatCurrency(analytics.topCategory.spent, language, currency)}</p>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{t.noCategoryData}</div>
              )}
            </Card>

            <Card title={t.momentum} description={t.momentumDesc}>
              <div className="grid gap-3">
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
                  <div className={['flex h-11 w-11 items-center justify-center rounded-2xl text-white', analytics.summary.net >= 0 ? 'bg-emerald-600' : 'bg-rose-600'].join(' ')}>
                    {analytics.summary.net >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{formatCurrency(analytics.summary.net, language, currency)}</p>
                    <p className="text-sm text-slate-500">{t.netResultForPeriod}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white">
                    <Filter size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{analytics.summary.transactionsCount} {t.transactionsInView}</p>
                    <p className="text-sm text-slate-500">{t.selectedPeriodChanges}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                    <BarChart3 size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{goals.length} {t.goalsInProgress}</p>
                    <p className="text-sm text-slate-500">{t.smallContributionsVisible}</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </PageShell>
  );
}

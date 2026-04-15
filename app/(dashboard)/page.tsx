'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Flag, PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageShell } from '@/components/ui/PageShell';
import { api } from '@/lib/api';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { useAppState } from '@/providers/AppStateProvider';

type PeriodFilter = '30d' | '90d' | '12m' | 'all';

type DashboardSummaryResponse = {
  summary: {
    income: number;
    expenses: number;
    balance: number;
    savingsRate: number;
    plannedBudget: number;
    goalsProgress: number;
    activeGoals: number;
    categoriesWithLimit: number;
    transactionsInView: number;
  };
  topGoal: {
    id: string;
    title: string;
    targetAmount: number;
    currentAmount: number;
  } | null;
  monthlyTrend: Array<{
    key: string;
    label: string;
    income: number;
    expenses: number;
  }>;
  spendingByCategory: Array<{
    id: string;
    name: string;
    limit: number;
    spent: number;
  }>;
  latestTransactions: Array<{
    id: string;
    title: string;
    amount: number;
    type: 'INCOME' | 'EXPENSE';
  }>;
};

function buildSparkline(values: number[]) {
  if (values.length === 0) return '';

  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);

  return values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * 100;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(' ');
}

export default function DashboardPage() {
  const { currentUser, currency, language, searchQuery, t } = useAppState();
  const [period, setPeriod] = useState<PeriodFilter>('30d');
  const [dashboardData, setDashboardData] = useState<DashboardSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const periodOptions: { value: PeriodFilter; label: string }[] = [
    { value: '30d', label: t.period30d },
    { value: '90d', label: t.period90d },
    { value: '12m', label: t.period12m },
    { value: 'all', label: t.periodAll },
  ];

  useEffect(() => {
    if (!currentUser) return;

    const loadDashboardSummary = async () => {
      setIsLoading(true);
      try {
        const response = await api.get<DashboardSummaryResponse>('/dashboard/summary', {
          params: {
            userId: currentUser.id,
            period,
          },
        });
        setDashboardData(response.data);
      } catch (error) {
        console.error('Failed to load dashboard summary', error);
        setDashboardData(null);
      } finally {
        setIsLoading(false);
      }
    };

    void loadDashboardSummary();
  }, [currentUser, period]);

  const info = searchQuery ? `${t.searchPlaceholder}: "${searchQuery}"` : t.dashboardDesc;
  const netValues = dashboardData?.monthlyTrend.map((item) => item.income - item.expenses) ?? [];
  const sparklinePoints = buildSparkline(netValues);
  const maxCategorySpent = Math.max(...(dashboardData?.spendingByCategory.map((item) => Math.max(item.spent, item.limit)) ?? [1]), 1);
  const hasData = Boolean(dashboardData && (
    dashboardData.summary.transactionsInView > 0 ||
    dashboardData.summary.categoriesWithLimit > 0 ||
    dashboardData.summary.activeGoals > 0
  ));

  const summary = dashboardData?.summary;

  return (
    <PageShell title={t.dashboard} description={info}>
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-panel sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-slate-500">{t.analyticsView}</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950 sm:text-2xl">{t.analyticsHeroTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{t.analyticsHeroDesc}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {periodOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setPeriod(option.value)}
              className={[
                'rounded-2xl border px-4 py-2.5 text-sm font-medium transition-colors',
                period === option.value ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900',
              ].join(' ')}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-panel">
          Loading dashboard...
        </div>
      ) : null}

      {summary ? (
        <div className="grid gap-4 sm:gap-5 xl:grid-cols-4">
          <Card title={t.balance} value={formatCurrency(summary.balance, language, currency)} description={t.differenceIncomeExpenses} />
          <Card title={t.income} value={formatCurrency(summary.income, language, currency)} description={t.sumIncomeOperations} />
          <Card title={t.expenses} value={formatCurrency(summary.expenses, language, currency)} description={t.sumExpenseOperations} />
          <Card title={t.savingsRate} value={formatPercent(Math.max(summary.savingsRate, 0), language)} description={t.incomeLeftAfterSpending} />
        </div>
      ) : null}

      {!isLoading && !hasData ? <EmptyState title={t.yourDashboardReady} description={t.yourDashboardReadyDesc} /> : null}

      {dashboardData && hasData ? (
        <>
          <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1.15fr_0.85fr]">
            <Card title={t.netTrend} description={t.monthlyBalanceFlow}>
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{formatCurrency(summary?.balance ?? 0, language, currency)}</p>
                    <p className="mt-1 text-sm text-slate-500">{t.netResultForPeriod}</p>
                  </div>
                  <div className={['flex h-11 w-11 items-center justify-center rounded-2xl text-white', (summary?.balance ?? 0) >= 0 ? 'bg-emerald-600' : 'bg-rose-600'].join(' ')}>
                    {(summary?.balance ?? 0) >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  </div>
                </div>
                <div className="mt-5 h-32">
                  <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
                    <defs>
                      <linearGradient id="trendGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <polyline fill="none" stroke="#cbd5e1" strokeWidth="1" points="0,85 100,85" />
                    {sparklinePoints ? (
                      <>
                        <polyline fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={sparklinePoints} />
                        <polyline fill="url(#trendGradient)" stroke="none" points={`0,100 ${sparklinePoints} 100,100`} />
                      </>
                    ) : null}
                  </svg>
                </div>
                <div className="mt-3 grid grid-cols-6 gap-2 text-center text-xs text-slate-500">
                  {dashboardData.monthlyTrend.map((item) => (
                    <span key={item.key}>{item.label}</span>
                  ))}
                </div>
              </div>
            </Card>

            <Card title={t.spendingByCategory} description={t.expenseVolumeGoing}>
              <div className="space-y-3">
                {dashboardData.spendingByCategory.length > 0 ? (
                  dashboardData.spendingByCategory.map((category) => {
                    const usage = category.limit > 0 ? category.spent / category.limit : 0;
                    return (
                      <div key={category.id} className="rounded-2xl bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-900">{category.name}</span>
                          <span className="text-slate-500">{formatCurrency(category.spent, language, currency)}</span>
                        </div>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div className={['h-full rounded-full', usage > 1 ? 'bg-rose-500' : 'bg-brand-500'].join(' ')} style={{ width: `${Math.max((category.spent / maxCategorySpent) * 100, 8)}%` }} />
                        </div>
                        <p className="mt-3 text-xs text-slate-500">
                          {category.limit > 0 ? `${t.limitUsage}: ${formatPercent(usage, language)}` : t.noLimitSet}
                        </p>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{t.noExpenseCategoriesYet}</div>
                )}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
            <Card title={t.budgetPlan} value={formatCurrency(summary?.plannedBudget ?? 0, language, currency)} description={`${t.categoriesWithLimit}: ${summary?.categoriesWithLimit ?? 0}`}>
              <div className="space-y-3">
                {dashboardData.spendingByCategory.length > 0 ? (
                  dashboardData.spendingByCategory.slice(0, 3).map((category) => {
                    const progress = category.limit > 0 ? Math.min(category.spent / category.limit, 1) : 0;

                    return (
                      <div key={category.id} className="rounded-2xl bg-slate-50 px-4 py-3">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-800">{category.name}</span>
                          <span className="text-slate-500">{formatPercent(progress, language)}</span>
                        </div>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${progress * 100}%` }} />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{t.noBudgetCategoriesYet}</div>
                )}
              </div>
            </Card>

            <Card title={t.averageGoals} value={formatPercent(summary?.goalsProgress ?? 0, language)} description={`${t.activeGoals}: ${summary?.activeGoals ?? 0}`}>
              {dashboardData.topGoal ? (
                <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{t.closestGoal}</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900">{dashboardData.topGoal.title}</p>
                    </div>
                    <Flag size={18} className="text-emerald-600" />
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-emerald-100">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min((dashboardData.topGoal.currentAmount / Math.max(dashboardData.topGoal.targetAmount, 1)) * 100, 100)}%` }} />
                  </div>
                  <p className="mt-3 text-sm text-slate-600">
                    {formatCurrency(dashboardData.topGoal.currentAmount, language, currency)} / {formatCurrency(dashboardData.topGoal.targetAmount, language, currency)}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{t.noGoalsYet}</div>
              )}
            </Card>
          </div>

          <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <Card title={t.recentActivity} description={t.recentActivityDesc}>
              <div className="space-y-3">
                {dashboardData.latestTransactions.length > 0 ? (
                  dashboardData.latestTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{transaction.title}</p>
                        <p className="mt-1 text-sm text-slate-500">{transaction.type === 'INCOME' ? t.incomeType : t.expense}</p>
                      </div>
                      <span className={['shrink-0 text-sm font-semibold', transaction.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'].join(' ')}>
                        {formatCurrency(transaction.amount, language, currency)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">{t.recentTransactionsHint}</div>
                )}
              </div>
            </Card>

            <Card title={t.momentum} description={t.momentumDesc}>
              <div className="grid gap-3">
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white">
                    <Wallet size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{summary?.transactionsInView ?? 0} {t.transactionsInView}</p>
                    <p className="text-sm text-slate-500">{t.selectedPeriodChanges}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
                    <PiggyBank size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{summary?.categoriesWithLimit ?? 0} {t.activeBudgetCategories}</p>
                    <p className="text-sm text-slate-500">{t.limitsHelpAttention}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                    <ArrowUpRight size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{summary?.activeGoals ?? 0} {t.goalsInProgress}</p>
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

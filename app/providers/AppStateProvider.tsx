'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';
import type { CurrencyCode, LanguageCode, TranslationDictionary } from '@/lib/i18n';
import { currencyLabels, formatCurrency } from '@/lib/formatters';
import { dictionaries } from '@/lib/i18n';

export type AppUser = {
  id: string;
  name: string | null;
  email: string;
  language: LanguageCode;
  currency: CurrencyCode;
};

export type Category = {
  id: string;
  userId: string;
  name: string;
  limit: number;
};

export type Transaction = {
  id: string;
  userId: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  categoryId: string | null;
  note: string;
};

export type Goal = {
  id: string;
  userId: string;
  title: string;
  target: number;
  saved: number;
  deadline: string;
};

type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type TransactionInput = Omit<Transaction, 'id' | 'userId'>;
type CategoryInput = Omit<Category, 'id' | 'userId'>;
type GoalInput = Omit<Goal, 'id' | 'userId'>;

type ActionResult = {
  ok: boolean;
  message?: string;
};

type NotificationItem = {
  id: string;
  title: string;
  description: string;
};

type SearchResult = {
  id: string;
  label: string;
  description: string;
  href: '/' | '/analytics' | '/transactions' | '/budget' | '/goals';
};

type AppStateContextValue = {
  hydrated: boolean;
  isLoading: boolean;
  currentUser: AppUser | null;
  categories: Category[];
  transactions: Transaction[];
  goals: Goal[];
  language: LanguageCode;
  currency: CurrencyCode;
  t: TranslationDictionary;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  searchResults: SearchResult[];
  notifications: NotificationItem[];
  register: (input: RegisterInput) => Promise<ActionResult>;
  login: (input: LoginInput) => Promise<ActionResult>;
  logout: () => void;
  updatePreferences: (input: { language: LanguageCode; currency: CurrencyCode }) => Promise<ActionResult>;
  addTransaction: (input: TransactionInput) => Promise<ActionResult>;
  updateTransaction: (id: string, input: TransactionInput) => Promise<ActionResult>;
  deleteTransaction: (id: string) => Promise<ActionResult>;
  addCategory: (input: CategoryInput) => Promise<ActionResult>;
  updateCategory: (id: string, input: CategoryInput) => Promise<ActionResult>;
  deleteCategory: (id: string) => Promise<ActionResult>;
  addGoal: (input: GoalInput) => Promise<ActionResult>;
  updateGoal: (id: string, input: GoalInput) => Promise<ActionResult>;
  deleteGoal: (id: string) => Promise<ActionResult>;
};

type ApiTransaction = {
  id: string;
  userId: string;
  title: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  date: string;
  categoryId: string | null;
  comment: string | null;
};

type ApiGoal = {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
};

const STORAGE_KEY = 'finance-dashboard-user-id';
const AppStateContext = createContext<AppStateContextValue | null>(null);

function extractErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error && 'response' in error) {
    const response = error.response as { data?: { message?: string } };
    return response.data?.message || fallback;
  }
  return fallback;
}

function mapTransaction(transaction: ApiTransaction): Transaction {
  return {
    id: transaction.id,
    userId: transaction.userId,
    title: transaction.title,
    amount: transaction.amount,
    type: transaction.type === 'INCOME' ? 'income' : 'expense',
    date: transaction.date,
    categoryId: transaction.categoryId,
    note: transaction.comment || '',
  };
}

function mapGoal(goal: ApiGoal): Goal {
  return {
    id: goal.id,
    userId: goal.userId,
    title: goal.title,
    target: goal.targetAmount,
    saved: goal.currentAmount,
    deadline: goal.deadline ? goal.deadline.slice(0, 10) : '',
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const language = currentUser?.language ?? 'en';
  const currency = currentUser?.currency ?? 'USD';
  const t = dictionaries[language];

  const loadUserData = async (userId: string) => {
    const [userResponse, categoriesResponse, transactionsResponse, goalsResponse] = await Promise.all([
      api.get<AppUser>('/auth/me', { params: { userId } }),
      api.get<Category[]>('/categories', { params: { userId } }),
      api.get<ApiTransaction[]>('/transactions', { params: { userId } }),
      api.get<ApiGoal[]>('/goals', { params: { userId } }),
    ]);

    setCurrentUser(userResponse.data);
    setCategories(categoriesResponse.data);
    setTransactions(transactionsResponse.data.map(mapTransaction));
    setGoals(goalsResponse.data.map(mapGoal));
  };

  useEffect(() => {
    const initialize = async () => {
      const userId = window.localStorage.getItem(STORAGE_KEY);
      if (!userId) {
        setHydrated(true);
        return;
      }
      setIsLoading(true);
      try {
        await loadUserData(userId);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
        setCurrentUser(null);
        setCategories([]);
        setTransactions([]);
        setGoals([]);
      } finally {
        setIsLoading(false);
        setHydrated(true);
      }
    };
    void initialize();
  }, []);

  const notifications = useMemo(() => {
    if (!currentUser) {
      return [];
    }

    const items: NotificationItem[] = [];
    for (const category of categories) {
      const spent = transactions
        .filter((transaction) => transaction.categoryId === category.id && transaction.type === 'expense')
        .reduce((sum, transaction) => sum + transaction.amount, 0);

      if (category.limit > 0 && spent > category.limit) {
        items.push({
          id: `budget-${category.id}`,
          title: t.overBudget,
          description: `${category.name}: ${formatCurrency(spent, language, currency)} / ${formatCurrency(category.limit, language, currency)}`,
        });
      }
    }

    for (const goal of goals) {
      const progress = goal.target > 0 ? goal.saved / goal.target : 0;
      if (progress >= 0.8 && progress < 1) {
        items.push({
          id: `goal-${goal.id}`,
          title: t.goalProgress,
          description: `${goal.title}: ${Math.round(progress * 100)}%`,
        });
      }
    }

    if (transactions.length === 0) {
      items.push({
        id: 'transactions-empty',
        title: t.noTransactions,
        description: t.noTransactionsDesc,
      });
    }

    return items;
  }, [categories, currency, currentUser, goals, language, t, transactions]);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }

    const categoryResults = categories
      .filter((category) => category.name.toLowerCase().includes(query))
      .map((category) => ({ id: `category-${category.id}`, label: category.name, description: t.budget, href: '/budget' as const }));

    const transactionResults = transactions
      .filter((transaction) => `${transaction.title} ${transaction.note}`.toLowerCase().includes(query))
      .map((transaction) => ({
        id: `transaction-${transaction.id}`,
        label: transaction.title,
        description: `${t.transactions} · ${formatCurrency(transaction.amount, language, currency)}`,
        href: '/transactions' as const,
      }));

    const goalResults = goals
      .filter((goal) => goal.title.toLowerCase().includes(query))
      .map((goal) => ({
        id: `goal-${goal.id}`,
        label: goal.title,
        description: `${t.goals} · ${formatCurrency(goal.saved, language, currency)}`,
        href: '/goals' as const,
      }));

    const analyticsResults = [
      {
        id: 'analytics-overview',
        label: t.analytics,
        description: t.analyticsDesc,
        href: '/analytics' as const,
      },
    ].filter((item) => `${item.label} ${item.description}`.toLowerCase().includes(query));

    return [...transactionResults, ...categoryResults, ...goalResults, ...analyticsResults].slice(0, 8);
  }, [categories, currency, goals, language, searchQuery, t, transactions]);

  const register = async (input: RegisterInput) => {
    try {
      const response = await api.post<AppUser>('/auth/register', input);
      const user = response.data;
      window.localStorage.setItem(STORAGE_KEY, user.id);
      setCurrentUser(user);
      await loadUserData(user.id);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to register') };
    }
  };

  const login = async (input: LoginInput) => {
    try {
      const response = await api.post<AppUser>('/auth/login', input);
      const user = response.data;
      window.localStorage.setItem(STORAGE_KEY, user.id);
      setCurrentUser(user);
      await loadUserData(user.id);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to sign in') };
    }
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setCurrentUser(null);
    setCategories([]);
    setTransactions([]);
    setGoals([]);
    setSearchQuery('');
  };

  const updatePreferences = async (input: { language: LanguageCode; currency: CurrencyCode }) => {
    if (!currentUser) {
      return { ok: false, message: 'User is not authenticated' };
    }
    try {
      const response = await api.patch<AppUser>(`/users/${currentUser.id}/preferences`, input);
      setCurrentUser(response.data);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to save preferences') };
    }
  };

  const addTransaction = async (input: TransactionInput) => {
    if (!currentUser) return { ok: false, message: 'User is not authenticated' };
    try {
      const response = await api.post<ApiTransaction>('/transactions', {
        userId: currentUser.id,
        title: input.title,
        amount: input.amount,
        type: input.type === 'income' ? 'INCOME' : 'EXPENSE',
        date: input.date,
        categoryId: input.type === 'income' ? null : input.categoryId,
        comment: input.note,
      });
      setTransactions((currentTransactions) => [mapTransaction(response.data), ...currentTransactions]);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to add transaction') };
    }
  };

  const updateTransaction = async (id: string, input: TransactionInput) => {
    try {
      const response = await api.patch<ApiTransaction>(`/transactions/${id}`, {
        title: input.title,
        amount: input.amount,
        type: input.type === 'income' ? 'INCOME' : 'EXPENSE',
        date: input.date,
        categoryId: input.type === 'income' ? null : input.categoryId,
        comment: input.note,
      });
      setTransactions((currentTransactions) => currentTransactions.map((transaction) => (transaction.id === id ? mapTransaction(response.data) : transaction)));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to update transaction') };
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions((currentTransactions) => currentTransactions.filter((transaction) => transaction.id !== id));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to delete transaction') };
    }
  };

  const addCategory = async (input: CategoryInput) => {
    if (!currentUser) return { ok: false, message: 'User is not authenticated' };
    try {
      const response = await api.post<Category>('/categories', { userId: currentUser.id, name: input.name, limit: input.limit });
      setCategories((current) => [...current, response.data].sort((a, b) => a.name.localeCompare(b.name)));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to add category') };
    }
  };

  const updateCategory = async (id: string, input: CategoryInput) => {
    try {
      const response = await api.patch<Category>(`/categories/${id}`, input);
      setCategories((current) => current.map((category) => (category.id === id ? response.data : category)).sort((a, b) => a.name.localeCompare(b.name)));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to update category') };
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await api.delete(`/categories/${id}`);
      setCategories((current) => current.filter((category) => category.id !== id));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to delete category') };
    }
  };

  const addGoal = async (input: GoalInput) => {
    if (!currentUser) return { ok: false, message: 'User is not authenticated' };
    try {
      const response = await api.post<ApiGoal>('/goals', {
        userId: currentUser.id,
        title: input.title,
        targetAmount: input.target,
        currentAmount: input.saved,
        deadline: input.deadline || null,
      });
      setGoals((current) => [mapGoal(response.data), ...current]);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to add goal') };
    }
  };

  const updateGoal = async (id: string, input: GoalInput) => {
    try {
      const response = await api.patch<ApiGoal>(`/goals/${id}`, {
        title: input.title,
        targetAmount: input.target,
        currentAmount: input.saved,
        deadline: input.deadline || null,
      });
      setGoals((current) => current.map((goal) => (goal.id === id ? mapGoal(response.data) : goal)));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to update goal') };
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await api.delete(`/goals/${id}`);
      setGoals((current) => current.filter((goal) => goal.id !== id));
      return { ok: true };
    } catch (error) {
      return { ok: false, message: extractErrorMessage(error, 'Unable to delete goal') };
    }
  };

  return (
    <AppStateContext.Provider
      value={{
        hydrated,
        isLoading,
        currentUser,
        categories,
        transactions,
        goals,
        language,
        currency,
        t,
        searchQuery,
        setSearchQuery,
        searchResults,
        notifications,
        register,
        login,
        logout,
        updatePreferences,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        updateCategory,
        deleteCategory,
        addGoal,
        updateGoal,
        deleteGoal,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
}

export const supportedLanguages: { value: LanguageCode; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ru', label: 'Русский' },
  { value: 'uk', label: 'Українська' },
  { value: 'cs', label: 'Čeština' },
];

export const supportedCurrencies: { value: CurrencyCode; label: string }[] = (Object.keys(currencyLabels) as CurrencyCode[]).map((value) => ({
  value,
  label: currencyLabels[value],
}));

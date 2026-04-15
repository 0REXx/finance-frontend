'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { PageShell } from '@/components/ui/PageShell';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useAppState } from '@/providers/AppStateProvider';

type TransactionFormState = {
  title: string;
  amount: string;
  type: 'income' | 'expense';
  date: string;
  categoryId: string | null;
  note: string;
};

const createEmptyForm = (): TransactionFormState => ({
  title: '',
  amount: '',
  type: 'expense',
  date: new Date().toISOString().slice(0, 10),
  categoryId: null,
  note: '',
});

export default function TransactionsPage() {
  const { categories, transactions, addTransaction, updateTransaction, deleteTransaction, currency, language, searchQuery, t } = useAppState();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TransactionFormState>(createEmptyForm());
  const [editForm, setEditForm] = useState<TransactionFormState>(createEmptyForm());

  useEffect(() => {
    if (form.type === 'income') {
      if (form.categoryId !== null) {
        setForm((currentForm) => ({ ...currentForm, categoryId: null }));
      }
      return;
    }

    if (!form.categoryId && categories[0]) {
      setForm((currentForm) => ({ ...currentForm, categoryId: categories[0].id }));
    }
  }, [categories, form.categoryId, form.type]);

  useEffect(() => {
    if (editForm.type === 'income') {
      if (editForm.categoryId !== null) {
        setEditForm((currentForm) => ({ ...currentForm, categoryId: null }));
      }
      return;
    }

    if (!editForm.categoryId && categories[0]) {
      setEditForm((currentForm) => ({ ...currentForm, categoryId: categories[0].id }));
    }
  }, [categories, editForm.categoryId, editForm.type]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return transactions;
    return transactions.filter((transaction) => `${transaction.title} ${transaction.note}`.toLowerCase().includes(query));
  }, [searchQuery, transactions]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || !form.amount || (form.type === 'expense' && !form.categoryId)) return;

    const result = await addTransaction({
      title: form.title.trim(),
      amount: Number(form.amount),
      type: form.type,
      date: form.date,
      categoryId: form.type === 'income' ? null : form.categoryId,
      note: form.note.trim(),
    });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(t.transactionAdded);
    setForm({ ...createEmptyForm(), categoryId: categories[0]?.id ?? null });
  };

  const handleEditSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId || !editForm.title.trim() || !editForm.amount || (editForm.type === 'expense' && !editForm.categoryId)) return;

    const result = await updateTransaction(editingId, {
      title: editForm.title.trim(),
      amount: Number(editForm.amount),
      type: editForm.type,
      date: editForm.date,
      categoryId: editForm.type === 'income' ? null : editForm.categoryId,
      note: editForm.note.trim(),
    });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(t.transactionUpdated);
    setEditingId(null);
    setEditForm(createEmptyForm());
  };

  const hasCategories = categories.length > 0;
  const canSubmit = form.type === 'income' || hasCategories;

  return (
    <PageShell title={t.transactions} description={t.transactionsDesc}>
      {canSubmit ? (
        <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-panel sm:p-6 lg:grid-cols-6">
          <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 lg:col-span-2" placeholder={t.operationTitle} />
          <input value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.sum} />
          <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as 'income' | 'expense' })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500">
            <option value="expense">{t.expense}</option>
            <option value="income">{t.incomeType}</option>
          </select>
          <input value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" />
          {form.type === 'expense' ? (
            <select value={form.categoryId ?? ''} onChange={(event) => setForm({ ...form, categoryId: event.target.value || null })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500">
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Income entries do not require a category.
            </div>
          )}
          <input value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 lg:col-span-4" placeholder={t.comment} />
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-2">
            <button type="submit" className="flex-1 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800">
              {t.add}
            </button>
          </div>
        </form>
      ) : (
        <EmptyState title={t.category} description="Create a budget category first if you want to add expense transactions. Income entries can be added without categories." />
      )}

      {filteredTransactions.length === 0 ? (
        <EmptyState title={t.noTransactionsTitle} description={t.noTransactionsDesc} />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-panel lg:block">
            <div className="grid grid-cols-[1.2fr_0.9fr_0.8fr_0.9fr_1fr] gap-4 border-b border-slate-200 px-6 py-4 text-sm font-medium text-slate-500">
              <span>{t.action}</span>
              <span>{t.category}</span>
              <span>{t.date}</span>
              <span className="text-right">{t.amount}</span>
              <span className="text-right">{t.actions}</span>
            </div>
            {filteredTransactions.map((transaction) => {
              const category = categories.find((item) => item.id === transaction.categoryId);
              return (
                <div key={transaction.id} className="grid grid-cols-[1.2fr_0.9fr_0.8fr_0.9fr_1fr] gap-4 border-b border-slate-100 px-6 py-4 text-sm last:border-b-0">
                  <div>
                    <p className="font-medium text-slate-900">{transaction.title}</p>
                    {transaction.note ? <p className="mt-1 text-slate-500">{transaction.note}</p> : null}
                  </div>
                  <span className="text-slate-600">{transaction.type === 'income' ? '-' : category?.name ?? t.uncategorized}</span>
                  <span className="text-slate-600">{formatDate(transaction.date, language)}</span>
                  <span className={['text-right font-semibold', transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'].join(' ')}>
                    {formatCurrency(transaction.amount, language, currency)}
                  </span>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(transaction.id);
                        setEditForm({ title: transaction.title, amount: String(transaction.amount), type: transaction.type, date: transaction.date.slice(0, 10), categoryId: transaction.categoryId, note: transaction.note });
                      }}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {t.edit}
                    </button>
                    <button type="button" onClick={async () => { const result = await deleteTransaction(transaction.id); if (!result.ok) { toast.error(result.message); return; } toast.success(t.transactionDeleted); }} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50">
                      {t.delete}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 lg:hidden">
            {filteredTransactions.map((transaction) => {
              const category = categories.find((item) => item.id === transaction.categoryId);
              return (
                <section key={transaction.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-panel">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-slate-900">{transaction.title}</h3>
                      {transaction.note ? <p className="mt-1 text-sm text-slate-500">{transaction.note}</p> : null}
                    </div>
                    <span className={['shrink-0 text-sm font-semibold', transaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'].join(' ')}>
                      {formatCurrency(transaction.amount, language, currency)}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-slate-600">
                    <p>{t.date}: {formatDate(transaction.date, language)}</p>
                    <p>{t.category}: {transaction.type === 'income' ? '-' : category?.name ?? t.uncategorized}</p>
                  </div>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={() => { setEditingId(transaction.id); setEditForm({ title: transaction.title, amount: String(transaction.amount), type: transaction.type, date: transaction.date.slice(0, 10), categoryId: transaction.categoryId, note: transaction.note }); }} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                      {t.edit}
                    </button>
                    <button type="button" onClick={async () => { const result = await deleteTransaction(transaction.id); if (!result.ok) { toast.error(result.message); return; } toast.success(t.transactionDeleted); }} className="flex-1 rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">
                      {t.delete}
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(editingId)}
        onClose={() => {
          setEditingId(null);
          setEditForm(createEmptyForm());
        }}
        title={t.edit}
        description={t.transactionsDesc}
      >
        <form onSubmit={handleEditSubmit} className="grid gap-4">
          <input value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.operationTitle} />
          <input value={editForm.amount} onChange={(event) => setEditForm({ ...editForm, amount: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.sum} />
          <select value={editForm.type} onChange={(event) => setEditForm({ ...editForm, type: event.target.value as 'income' | 'expense' })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500">
            <option value="expense">{t.expense}</option>
            <option value="income">{t.incomeType}</option>
          </select>
          <input value={editForm.date} onChange={(event) => setEditForm({ ...editForm, date: event.target.value })} type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" />
          {editForm.type === 'expense' ? (
            <select value={editForm.categoryId ?? ''} onChange={(event) => setEditForm({ ...editForm, categoryId: event.target.value || null })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500">
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Income entries do not require a category.
            </div>
          )}
          <input value={editForm.note} onChange={(event) => setEditForm({ ...editForm, note: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.comment} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" className="flex-1 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800">
              {t.save}
            </button>
            <button type="button" onClick={() => { setEditingId(null); setEditForm(createEmptyForm()); }} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              {t.cancel}
            </button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}

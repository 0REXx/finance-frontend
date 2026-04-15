'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { PageShell } from '@/components/ui/PageShell';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { useAppState } from '@/providers/AppStateProvider';

type CategoryFormState = {
  name: string;
  limit: string;
};

const emptyForm: CategoryFormState = {
  name: '',
  limit: '',
};

export default function BudgetPage() {
  const { categories, transactions, addCategory, updateCategory, deleteCategory, currency, language, searchQuery, t } = useAppState();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryFormState>(emptyForm);
  const [editForm, setEditForm] = useState<CategoryFormState>(emptyForm);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return categories;
    return categories.filter((category) => category.name.toLowerCase().includes(query));
  }, [categories, searchQuery]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.limit) return;

    const result = await addCategory({ name: form.name.trim(), limit: Number(form.limit) });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(t.categoryAdded);
    setForm(emptyForm);
  };

  const handleEditSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId || !editForm.name.trim() || !editForm.limit) return;

    const result = await updateCategory(editingId, { name: editForm.name.trim(), limit: Number(editForm.limit) });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(t.categoryUpdated);
    setEditingId(null);
    setEditForm(emptyForm);
  };

  return (
    <PageShell title={t.budget} description={t.budgetDesc}>
      <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-panel sm:p-6 md:grid-cols-[1.5fr_1fr_auto]">
        <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.categoryName} />
        <input value={form.limit} onChange={(event) => setForm({ ...form, limit: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.limit} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800">
            {t.add}
          </button>
        </div>
      </form>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        {filteredCategories.map((category) => {
          const spent = transactions.filter((transaction) => transaction.categoryId === category.id && transaction.type === 'expense').reduce((sum, transaction) => sum + transaction.amount, 0);
          const progress = category.limit > 0 ? spent / category.limit : 0;

          return (
            <section key={category.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-panel sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold text-slate-900">{category.name}</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {t.limit}: {formatCurrency(category.limit, language, currency)} · {t.spent}: {formatCurrency(spent, language, currency)} · {t.usage}: {formatPercent(progress, language)}
                  </p>
                </div>
                <div className="flex gap-2 self-start">
                  <button type="button" onClick={() => { setEditingId(category.id); setEditForm({ name: category.name, limit: String(category.limit) }); }} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    {t.edit}
                  </button>
                  <button type="button" onClick={async () => { const result = await deleteCategory(category.id); if (!result.ok) { toast.error(result.message); return; } toast.success(t.categoryDeleted); }} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50">
                    {t.delete}
                  </button>
                </div>
              </div>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className={['h-full rounded-full', progress > 1 ? 'bg-rose-500' : 'bg-brand-500'].join(' ')} style={{ width: `${Math.min(progress * 100, 100)}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500 sm:text-sm">
                <span>{formatCurrency(0, language, currency)}</span>
                <span>{Math.round(Math.min(progress, 1) * 100)}%</span>
                <span>{formatCurrency(category.limit, language, currency)}</span>
              </div>
            </section>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(editingId)}
        onClose={() => {
          setEditingId(null);
          setEditForm(emptyForm);
        }}
        title={t.edit}
        description={t.budgetDesc}
      >
        <form onSubmit={handleEditSubmit} className="grid gap-4">
          <input value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.categoryName} />
          <input value={editForm.limit} onChange={(event) => setEditForm({ ...editForm, limit: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.limit} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" className="flex-1 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800">
              {t.save}
            </button>
            <button type="button" onClick={() => { setEditingId(null); setEditForm(emptyForm); }} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              {t.cancel}
            </button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}

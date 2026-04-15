'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { PageShell } from '@/components/ui/PageShell';
import { formatCurrency, formatPercent } from '@/lib/formatters';
import { useAppState } from '@/providers/AppStateProvider';

type GoalFormState = {
  title: string;
  target: string;
  saved: string;
  deadline: string;
};

const emptyForm: GoalFormState = {
  title: '',
  target: '',
  saved: '',
  deadline: '',
};

export default function GoalsPage() {
  const { goals, addGoal, updateGoal, deleteGoal, currency, language, searchQuery, t } = useAppState();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<GoalFormState>(emptyForm);
  const [editForm, setEditForm] = useState<GoalFormState>(emptyForm);

  const filteredGoals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return goals;
    return goals.filter((goal) => goal.title.toLowerCase().includes(query));
  }, [goals, searchQuery]);

  const previewTarget = Number(form.target || 0);
  const previewSaved = Number(form.saved || 0);
  const previewProgress = previewTarget > 0 ? Math.min(previewSaved / previewTarget, 1) : 0;
  const editPreviewTarget = Number(editForm.target || 0);
  const editPreviewSaved = Number(editForm.saved || 0);
  const editPreviewProgress = editPreviewTarget > 0 ? Math.min(editPreviewSaved / editPreviewTarget, 1) : 0;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || !form.target) return;

    const result = await addGoal({ title: form.title.trim(), target: Number(form.target), saved: Number(form.saved || 0), deadline: form.deadline });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(t.goalAdded);
    setForm(emptyForm);
  };

  const handleEditSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId || !editForm.title.trim() || !editForm.target) return;

    const result = await updateGoal(editingId, {
      title: editForm.title.trim(),
      target: Number(editForm.target),
      saved: Number(editForm.saved || 0),
      deadline: editForm.deadline,
    });
    if (!result.ok) {
      toast.error(result.message);
      return;
    }

    toast.success(t.goalUpdated);
    setEditingId(null);
    setEditForm(emptyForm);
  };

  return (
    <PageShell title={t.goals} description={t.goalsDesc}>
      <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-panel sm:p-6 lg:grid-cols-4">
        <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.goalName} />
        <input value={form.target} onChange={(event) => setForm({ ...form, target: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.targetAmount} />
        <input value={form.saved} onChange={(event) => setForm({ ...form, saved: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.alreadySaved} />
        <input value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" />
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <span>Progress preview</span>
              <span>{formatPercent(previewProgress, language)}</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${previewProgress * 100}%` }} />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4">
          <button type="submit" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800">
            {t.addGoal}
          </button>
        </div>
      </form>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-2">
        {filteredGoals.map((goal) => {
          const progress = goal.target > 0 ? Math.min(goal.saved / goal.target, 1) : 0;
          return (
            <section key={goal.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-panel sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold text-slate-900">{goal.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {formatCurrency(goal.saved, language, currency)} / {formatCurrency(goal.target, language, currency)} · {t.completed}: {formatPercent(progress, language)}
                  </p>
                  {goal.deadline ? <p className="mt-1 text-sm text-slate-500">{t.dueDate}: {goal.deadline}</p> : null}
                </div>
                <div className="flex gap-2 self-start">
                  <button type="button" onClick={() => { setEditingId(goal.id); setEditForm({ title: goal.title, target: String(goal.target), saved: String(goal.saved), deadline: goal.deadline }); }} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    {t.edit}
                  </button>
                  <button type="button" onClick={async () => { const result = await deleteGoal(goal.id); if (!result.ok) { toast.error(result.message); return; } toast.success(t.goalDeleted); }} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50">
                    {t.delete}
                  </button>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-3 text-xs text-slate-500 sm:text-sm">
                <span>{formatCurrency(goal.saved, language, currency)}</span>
                <span>{Math.round(progress * 100)}%</span>
                <span>{formatCurrency(goal.target, language, currency)}</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${progress * 100}%` }} />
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
        description={t.goalsDesc}
      >
        <form onSubmit={handleEditSubmit} className="grid gap-4">
          <input value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.goalName} />
          <input value={editForm.target} onChange={(event) => setEditForm({ ...editForm, target: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.targetAmount} />
          <input value={editForm.saved} onChange={(event) => setEditForm({ ...editForm, saved: event.target.value })} type="number" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" placeholder={t.alreadySaved} />
          <input value={editForm.deadline} onChange={(event) => setEditForm({ ...editForm, deadline: event.target.value })} type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500" />
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col gap-2 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <span>Progress preview</span>
              <span>{formatPercent(editPreviewProgress, language)}</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${editPreviewProgress * 100}%` }} />
            </div>
          </div>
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

type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-slate-300 bg-white/80 px-5 py-10 text-center shadow-panel sm:px-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-brand-100/60 to-transparent" />
      <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-sm font-semibold tracking-[0.2em] text-white">
        FP
      </div>
      <h3 className="relative mt-5 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="relative mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

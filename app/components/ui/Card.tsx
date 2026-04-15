import type { ReactNode } from 'react';

type CardProps = {
  title: string;
  value?: string;
  description?: string;
  children?: ReactNode;
};

export function Card({ title, value, description, children }: CardProps) {
  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-panel sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          {value ? <p className="mt-2 text-2xl font-semibold text-slate-950 sm:mt-3 sm:text-3xl">{value}</p> : null}
          {description ? <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p> : null}
        </div>
      </div>
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}

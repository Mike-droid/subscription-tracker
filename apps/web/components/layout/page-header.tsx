import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  /** Rendered at the top-right, e.g. the theme toggle. */
  actions?: ReactNode;
}

export function PageHeader({ title, actions }: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4">
      <h1 className="text-3xl font-bold text-primary">{title}</h1>
      {actions && <div className="flex gap-2">{actions}</div>}
    </header>
  );
}

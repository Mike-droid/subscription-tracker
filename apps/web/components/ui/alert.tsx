import type { ReactNode } from 'react';

export interface AlertProps {
  children: ReactNode;
}

/** Error message announced to screen readers when it appears. */
export function Alert({ children }: AlertProps) {
  return (
    <p
      role="alert"
      className="my-4 rounded-card border border-current bg-surface px-3 py-2 text-danger"
    >
      {children}
    </p>
  );
}

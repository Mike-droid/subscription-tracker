import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface FieldProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** A visible label wrapping one or more controls (wrapping associates them without ids). */
export function Field({ label, children, className }: FieldProps) {
  return (
    <label className={cn('grid gap-1', className)}>
      <span className="text-sm text-text-muted">{label}</span>
      {children}
    </label>
  );
}

const CONTROL = 'min-w-0 rounded-card border border-border bg-surface px-2 py-1.5 text-text';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(CONTROL, className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn(CONTROL, className)} {...props} />;
}

/** Lays several controls side by side inside one Field, e.g. "Every [1] [month]". */
export function FieldRow({ children }: { children: ReactNode }) {
  return <span className="flex gap-1 *:flex-1">{children}</span>;
}

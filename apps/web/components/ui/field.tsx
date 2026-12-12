import type { ComponentProps, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './field.module.css';

export interface FieldProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** A visible label wrapping one or more controls (wrapping associates them without ids). */
export function Field({ label, children, className }: FieldProps) {
  return (
    <label className={cx(styles.field, className)}>
      <span className={styles.label}>{label}</span>
      {children}
    </label>
  );
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cx(styles.control, className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cx(styles.control, className)} {...props} />;
}

/** Lays several controls side by side inside one Field, e.g. "Every [1] [month]". */
export function FieldRow({ children }: { children: ReactNode }) {
  return <span className={styles.row}>{children}</span>;
}

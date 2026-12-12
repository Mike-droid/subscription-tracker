import type { ReactNode } from 'react';
import styles from './alert.module.css';

export interface AlertProps {
  children: ReactNode;
}

/** Error message announced to screen readers when it appears. */
export function Alert({ children }: AlertProps) {
  return (
    <p role="alert" className={styles.alert}>
      {children}
    </p>
  );
}

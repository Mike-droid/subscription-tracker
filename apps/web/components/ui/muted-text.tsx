import type { ReactNode } from 'react';
import styles from './muted-text.module.css';

/** Secondary text: empty states, loading messages, hints. */
export function MutedText({ children }: { children: ReactNode }) {
  return <p className={styles.muted}>{children}</p>;
}

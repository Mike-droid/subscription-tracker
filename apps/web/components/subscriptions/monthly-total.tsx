import { monthlyTotalsLabel } from '@/lib/format';
import styles from './monthly-total.module.css';

export interface MonthlyTotalProps {
  /** Average monthly cost per currency, in minor units. */
  totals: Record<string, number>;
}

export function MonthlyTotal({ totals }: MonthlyTotalProps) {
  return <p className={styles.total}>{monthlyTotalsLabel(totals)}</p>;
}

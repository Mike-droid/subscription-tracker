import { monthlyTotalsLabel } from '@/lib/format';

export interface MonthlyTotalProps {
  /** Average monthly cost per currency, in minor units. */
  totals: Record<string, number>;
}

export function MonthlyTotal({ totals }: MonthlyTotalProps) {
  return <p className="mt-1 text-text-muted">{monthlyTotalsLabel(totals)}</p>;
}

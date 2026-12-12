import { formatMoney, type BillingCycle, type CycleUnit } from '@subtracker/billing-core';

const ADJECTIVE: Record<CycleUnit, string> = {
  day: 'daily',
  week: 'weekly',
  month: 'monthly',
  year: 'yearly',
};

/** { unit: 'month', interval: 1 } -> "monthly"; { unit: 'week', interval: 2 } -> "every 2 weeks". */
export function cycleLabel({ unit, interval }: BillingCycle): string {
  return interval === 1 ? ADJECTIVE[unit] : `every ${interval} ${unit}s`;
}

/** 0 -> "today", 1 -> "tomorrow", 5 -> "in 5 days". */
export function relativeDaysLabel(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
}

/** { USD: 1599, EUR: 999 } -> "$15.99 + €9.99 / month". */
export function monthlyTotalsLabel(totals: Record<string, number>): string {
  const parts = Object.entries(totals).map(([currency, cents]) => formatMoney(cents, currency));
  return parts.length === 0 ? 'No active subscriptions' : `${parts.join(' + ')} / month`;
}

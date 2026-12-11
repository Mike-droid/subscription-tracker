import {
  compareIsoDates,
  daysBetween,
  monthlyEquivalent,
  nextRenewal,
  type BillingCycle,
  type IsoDate,
} from '@subtracker/billing-core';
import { toIsoDate, type Subscription } from '@subtracker/db';

/** What the API returns: the stored row plus values derived with billing-core. */
export interface SubscriptionView {
  id: string;
  name: string;
  amountCents: number;
  currency: string;
  cycle: BillingCycle;
  startDate: IsoDate;
  remindDaysBefore: number;
  active: boolean;
  nextRenewal: IsoDate;
  daysUntilRenewal: number;
  monthlyCostCents: number;
}

export interface SubscriptionSummary {
  today: IsoDate;
  /** Active subscriptions' average monthly cost, per currency (minor units). */
  monthlyTotals: Record<string, number>;
  /** Active subscriptions renewing within the horizon, soonest first. */
  upcoming: SubscriptionView[];
}

export function toSubscriptionView(sub: Subscription, today: IsoDate): SubscriptionView {
  const cycle: BillingCycle = { unit: sub.cycleUnit, interval: sub.cycleInterval };
  const startDate = toIsoDate(sub.startDate);
  const next = nextRenewal(startDate, cycle, today);
  return {
    id: sub.id,
    name: sub.name,
    amountCents: sub.amountCents,
    currency: sub.currency,
    cycle,
    startDate,
    remindDaysBefore: sub.remindDaysBefore,
    active: sub.active,
    nextRenewal: next,
    daysUntilRenewal: daysBetween(today, next),
    monthlyCostCents: monthlyEquivalent(sub.amountCents, cycle),
  };
}

export function summarize(
  views: SubscriptionView[],
  today: IsoDate,
  horizonDays: number,
): SubscriptionSummary {
  const active = views.filter((v) => v.active);
  const monthlyTotals: Record<string, number> = {};
  for (const v of active) {
    monthlyTotals[v.currency] = (monthlyTotals[v.currency] ?? 0) + v.monthlyCostCents;
  }
  const upcoming = active
    .filter((v) => v.daysUntilRenewal <= horizonDays)
    .sort((a, b) => compareIsoDates(a.nextRenewal, b.nextRenewal));
  return { today, monthlyTotals, upcoming };
}

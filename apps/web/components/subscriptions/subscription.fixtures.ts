import type { Subscription } from '@/lib/api';

/** Story/test data. Dates are fixed so stories render the same every day. */
export function makeSubscription(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Streaming',
    amountCents: 1599,
    currency: 'USD',
    cycle: { unit: 'month', interval: 1 },
    startDate: '2026-01-14',
    remindDaysBefore: 3,
    active: true,
    nextRenewal: '2026-12-14',
    daysUntilRenewal: 2,
    monthlyCostCents: 1599,
    ...overrides,
  };
}

export const SUBSCRIPTIONS: Subscription[] = [
  makeSubscription(),
  makeSubscription({
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Music',
    amountCents: 1199,
    nextRenewal: '2026-12-21',
    daysUntilRenewal: 9,
    monthlyCostCents: 1199,
  }),
  makeSubscription({
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Cloud storage',
    amountCents: 9999,
    cycle: { unit: 'year', interval: 1 },
    nextRenewal: '2027-01-12',
    daysUntilRenewal: 31,
    remindDaysBefore: 7,
    monthlyCostCents: 833,
  }),
  makeSubscription({
    id: '00000000-0000-4000-8000-000000000004',
    name: 'Gym',
    amountCents: 2500,
    cycle: { unit: 'week', interval: 2 },
    nextRenewal: '2026-12-13',
    daysUntilRenewal: 1,
    monthlyCostCents: 5435,
    active: false,
  }),
];

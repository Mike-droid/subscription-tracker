import type { Subscription } from '@subtracker/db';
import { describe, expect, it } from 'vitest';
import { summarize, toSubscriptionView } from './subscription.view.js';

function row(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    userId: '00000000-0000-0000-0000-0000000000aa',
    name: 'Streaming',
    amountCents: 1200,
    currency: 'USD',
    cycleUnit: 'month',
    cycleInterval: 1,
    startDate: new Date('2025-01-31T00:00:00Z'),
    remindDaysBefore: 3,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe('toSubscriptionView', () => {
  it('derives next renewal, days until it and monthly cost', () => {
    const view = toSubscriptionView(row(), '2025-02-20');
    expect(view).toMatchObject({
      startDate: '2025-01-31',
      nextRenewal: '2025-02-28',
      daysUntilRenewal: 8,
      monthlyCostCents: 1200,
      cycle: { unit: 'month', interval: 1 },
    });
  });
});

describe('summarize', () => {
  it('totals active subscriptions per currency and lists upcoming renewals in order', () => {
    const today = '2025-02-20';
    const views = [
      row({ id: 'a', startDate: new Date('2025-01-31T00:00:00Z') }), // renews 02-28
      row({ id: 'b', startDate: new Date('2025-01-22T00:00:00Z') }), // renews 02-22
      row({ id: 'c', amountCents: 12000, cycleUnit: 'year', currency: 'EUR' }), // 2026-01-31
      row({ id: 'd', active: false, startDate: new Date('2025-01-21T00:00:00Z') }),
    ].map((r) => toSubscriptionView(r, today));

    const summary = summarize(views, today, 30);
    expect(summary.monthlyTotals).toEqual({ USD: 2400, EUR: 1000 });
    expect(summary.upcoming.map((v) => v.id)).toEqual(['b', 'a']);
  });
});

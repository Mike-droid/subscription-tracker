import { describe, expect, it } from 'vitest';
import { cycleLabel, monthlyTotalsLabel, relativeDaysLabel } from './format';
import { FIELDS, parseSubscriptionForm } from './subscription-form';

describe('format', () => {
  it('labels billing cycles', () => {
    expect(cycleLabel({ unit: 'month', interval: 1 })).toBe('monthly');
    expect(cycleLabel({ unit: 'week', interval: 2 })).toBe('every 2 weeks');
  });

  it('labels relative days', () => {
    expect([0, 1, 5].map(relativeDaysLabel)).toEqual(['today', 'tomorrow', 'in 5 days']);
  });

  it('labels monthly totals across currencies', () => {
    expect(monthlyTotalsLabel({})).toBe('No active subscriptions');
    expect(monthlyTotalsLabel({ USD: 1599, EUR: 999 })).toBe('$15.99 + €9.99 / month');
  });
});

describe('parseSubscriptionForm', () => {
  function form(values: Record<string, string>) {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    return data;
  }

  it('builds the API payload, converting the price to minor units', () => {
    const payload = parseSubscriptionForm(
      form({
        [FIELDS.name]: '  Streaming ',
        [FIELDS.amount]: '15.99',
        [FIELDS.currency]: 'usd',
        [FIELDS.cycleInterval]: '1',
        [FIELDS.cycleUnit]: 'month',
        [FIELDS.startDate]: '2026-01-31',
        [FIELDS.remindDaysBefore]: '3',
      }),
    );
    expect(payload).toEqual({
      name: 'Streaming',
      amountCents: 1599,
      currency: 'USD',
      cycleInterval: 1,
      cycleUnit: 'month',
      startDate: '2026-01-31',
      remindDaysBefore: 3,
    });
  });

  it('respects currencies without cents', () => {
    const payload = parseSubscriptionForm(
      form({ [FIELDS.amount]: '1500', [FIELDS.currency]: 'JPY' }),
    );
    expect(payload.amountCents).toBe(1500);
  });
});

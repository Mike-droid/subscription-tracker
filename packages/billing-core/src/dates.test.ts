import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, isIsoDate, parseIsoDate, todayIn } from './dates.js';
import { formatMoney, monthlyEquivalent, toMinorUnits } from './money.js';

describe('parseIsoDate', () => {
  it('accepts real calendar dates', () => {
    expect(parseIsoDate('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 });
  });

  it.each(['2025-02-29', '2025-13-01', '2025-04-31', '2025-1-01', '2025-01-01T00:00:00Z', ''])(
    'rejects %j',
    (value) => {
      expect(isIsoDate(value)).toBe(false);
    },
  );
});

describe('day arithmetic', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2024-12-31', 1)).toBe('2025-01-01');
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(daysBetween('2025-01-01', '2025-03-01')).toBe(59);
    expect(daysBetween('2025-03-01', '2025-01-01')).toBe(-59);
  });

  it('computes today in a given timezone', () => {
    const now = new Date('2025-06-01T02:00:00Z');
    expect(todayIn('UTC', now)).toBe('2025-06-01');
    expect(todayIn('America/Mexico_City', now)).toBe('2025-05-31');
  });
});

describe('money', () => {
  it('normalizes cycles to a monthly cost', () => {
    expect(monthlyEquivalent(1599, { unit: 'month', interval: 1 })).toBe(1599);
    expect(monthlyEquivalent(12000, { unit: 'year', interval: 1 })).toBe(1000);
    expect(monthlyEquivalent(3000, { unit: 'month', interval: 3 })).toBe(1000);
    expect(monthlyEquivalent(700, { unit: 'week', interval: 1 })).toBe(3044);
  });

  it('converts typed amounts to minor units per currency', () => {
    expect(toMinorUnits(15.99, 'USD')).toBe(1599);
    expect(toMinorUnits(0.1 + 0.2, 'USD')).toBe(30);
    expect(toMinorUnits(1500, 'JPY')).toBe(1500);
    expect(toMinorUnits(1.234, 'KWD')).toBe(1234);
  });

  it('formats minor units per currency', () => {
    expect(formatMoney(1599, 'USD')).toBe('$15.99');
    expect(formatMoney(1500, 'JPY')).toBe('¥1,500');
  });
});

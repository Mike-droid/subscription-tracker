import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addDays, compareIsoDates, daysInMonth, parseIsoDate } from './dates.js';
import {
  CYCLE_UNITS,
  nextRenewal,
  nthRenewal,
  renewalIndexOnOrAfter,
  renewalsBetween,
  type BillingCycle,
} from './renewals.js';

const monthly: BillingCycle = { unit: 'month', interval: 1 };
const yearly: BillingCycle = { unit: 'year', interval: 1 };

describe('nthRenewal', () => {
  it('clamps month-end anchors without drifting', () => {
    const dates = [0, 1, 2, 3, 4].map((n) => nthRenewal('2025-01-31', monthly, n));
    expect(dates).toEqual(['2025-01-31', '2025-02-28', '2025-03-31', '2025-04-30', '2025-05-31']);
  });

  it('uses Feb 29 in leap years', () => {
    expect(nthRenewal('2024-01-31', monthly, 1)).toBe('2024-02-29');
  });

  it('renews a leap-day yearly plan on Feb 28, back to Feb 29 in leap years', () => {
    const dates = [0, 1, 2, 3, 4].map((n) => nthRenewal('2024-02-29', yearly, n));
    expect(dates).toEqual(['2024-02-29', '2025-02-28', '2026-02-28', '2027-02-28', '2028-02-29']);
  });

  it('handles weekly, daily and multi-month intervals', () => {
    expect(nthRenewal('2025-12-29', { unit: 'week', interval: 2 }, 1)).toBe('2026-01-12');
    expect(nthRenewal('2025-03-01', { unit: 'day', interval: 30 }, 1)).toBe('2025-03-31');
    expect(nthRenewal('2025-11-30', { unit: 'month', interval: 3 }, 1)).toBe('2026-02-28');
  });

  it('rejects invalid cycles', () => {
    expect(() => nthRenewal('2025-01-01', { unit: 'month', interval: 0 }, 1)).toThrow();
    expect(() => nthRenewal('2025-01-01', { unit: 'month', interval: 1.5 }, 1)).toThrow();
  });
});

describe('nextRenewal', () => {
  it('returns the anchor when it is still in the future', () => {
    expect(nextRenewal('2025-06-15', monthly, '2025-01-01')).toBe('2025-06-15');
  });

  it('counts a renewal due today as next', () => {
    expect(nextRenewal('2025-01-15', monthly, '2025-03-15')).toBe('2025-03-15');
  });

  it('moves to the following period the day after a renewal', () => {
    expect(nextRenewal('2025-01-15', monthly, '2025-03-16')).toBe('2025-04-15');
  });

  it('respects clamping when looking up from mid-month', () => {
    expect(nextRenewal('2025-01-31', monthly, '2025-02-15')).toBe('2025-02-28');
    expect(nextRenewal('2025-01-31', monthly, '2025-03-01')).toBe('2025-03-31');
  });
});

describe('renewalsBetween', () => {
  it('lists renewals in an inclusive range', () => {
    expect(renewalsBetween('2025-01-31', monthly, '2025-02-28', '2025-05-30')).toEqual([
      '2025-02-28',
      '2025-03-31',
      '2025-04-30',
    ]);
  });

  it('returns nothing for an empty range', () => {
    expect(renewalsBetween('2025-01-10', monthly, '2025-01-11', '2025-02-09')).toEqual([]);
  });
});

// ---- Property-based tests: the rules above must hold for any anchor, cycle and date. ----

const isoDate = fc
  .integer({ min: 0, max: 365 * 150 })
  .map((offset) => addDays('1950-01-01', offset));

const cycle = fc.record({
  unit: fc.constantFrom(...CYCLE_UNITS),
  interval: fc.integer({ min: 1, max: 24 }),
});

describe('renewal properties', () => {
  it('next renewal is on or after both the date and the anchor', () => {
    fc.assert(
      fc.property(isoDate, cycle, isoDate, (anchor, c, date) => {
        const next = nextRenewal(anchor, c, date);
        expect(compareIsoDates(next, date)).toBeGreaterThanOrEqual(0);
        expect(compareIsoDates(next, anchor)).toBeGreaterThanOrEqual(0);
      }),
    );
  });

  it('next renewal is the earliest one: the previous renewal is before the date', () => {
    fc.assert(
      fc.property(isoDate, cycle, isoDate, (anchor, c, date) => {
        const n = renewalIndexOnOrAfter(anchor, c, date);
        if (n > 0) expect(compareIsoDates(nthRenewal(anchor, c, n - 1), date)).toBeLessThan(0);
      }),
    );
  });

  it('renewals are strictly increasing', () => {
    fc.assert(
      fc.property(isoDate, cycle, fc.integer({ min: 0, max: 200 }), (anchor, c, n) => {
        expect(compareIsoDates(nthRenewal(anchor, c, n), nthRenewal(anchor, c, n + 1))).toBe(-1);
      }),
    );
  });

  it('month and year renewals keep the anchor day, clamped to the month length', () => {
    const monthOrYear = fc.record({
      unit: fc.constantFrom('month' as const, 'year' as const),
      interval: fc.integer({ min: 1, max: 24 }),
    });
    fc.assert(
      fc.property(isoDate, monthOrYear, fc.integer({ min: 0, max: 200 }), (anchor, c, n) => {
        const a = parseIsoDate(anchor);
        const r = parseIsoDate(nthRenewal(anchor, c, n));
        expect(r.day).toBe(Math.min(a.day, daysInMonth(r.year, r.month)));
      }),
    );
  });

  it('renewalsBetween agrees with nextRenewal', () => {
    fc.assert(
      fc.property(
        isoDate,
        cycle,
        isoDate,
        fc.integer({ min: 0, max: 400 }),
        (anchor, c, from, span) => {
          const to = addDays(from, span);
          const list = renewalsBetween(anchor, c, from, to);
          const next = nextRenewal(anchor, c, from);
          if (compareIsoDates(next, to) <= 0) expect(list[0]).toBe(next);
          else expect(list).toEqual([]);
          for (const d of list) {
            expect(compareIsoDates(d, from)).toBeGreaterThanOrEqual(0);
            expect(compareIsoDates(d, to)).toBeLessThanOrEqual(0);
          }
        },
      ),
    );
  });
});

import {
  addDays,
  addMonthsClamped,
  compareIsoDates,
  daysBetween,
  parseIsoDate,
  type IsoDate,
} from './dates.js';

export const CYCLE_UNITS = ['day', 'week', 'month', 'year'] as const;
export type CycleUnit = (typeof CYCLE_UNITS)[number];

/** "Every `interval` `unit`s", e.g. { unit: 'month', interval: 3 } is quarterly. */
export interface BillingCycle {
  unit: CycleUnit;
  interval: number;
}

export class InvalidCycleError extends Error {
  constructor(cycle: BillingCycle) {
    super(`Invalid billing cycle ${JSON.stringify(cycle)}`);
    this.name = 'InvalidCycleError';
  }
}

export function assertValidCycle(cycle: BillingCycle): void {
  if (
    !CYCLE_UNITS.includes(cycle.unit) ||
    !Number.isInteger(cycle.interval) ||
    cycle.interval < 1
  ) {
    throw new InvalidCycleError(cycle);
  }
}

function monthsPerPeriod({ unit, interval }: BillingCycle): number | undefined {
  if (unit === 'month') return interval;
  if (unit === 'year') return interval * 12;
  return undefined;
}

function daysPerPeriod({ unit, interval }: BillingCycle): number {
  return unit === 'week' ? interval * 7 : interval;
}

/**
 * The `n`th renewal date counted from the anchor (n = 0 is the anchor itself).
 *
 * Month and year cycles are always computed from the anchor, never from the previous renewal,
 * so a plan started on Jan 31 renews Feb 28 (or 29), then Mar 31: it does not drift to the 28th.
 */
export function nthRenewal(anchor: IsoDate, cycle: BillingCycle, n: number): IsoDate {
  assertValidCycle(cycle);
  const months = monthsPerPeriod(cycle);
  if (months !== undefined) return addMonthsClamped(parseIsoDate(anchor), n * months);
  return addDays(anchor, n * daysPerPeriod(cycle));
}

/** Index of the first renewal on or after `date`. */
export function renewalIndexOnOrAfter(anchor: IsoDate, cycle: BillingCycle, date: IsoDate): number {
  assertValidCycle(cycle);
  if (compareIsoDates(date, anchor) <= 0) return 0;

  const months = monthsPerPeriod(cycle);
  if (months === undefined) {
    return Math.ceil(daysBetween(anchor, date) / daysPerPeriod(cycle));
  }

  // Start from the last period whose month is not after the target month, then step forward.
  // Clamping only ever moves a renewal earlier within its month, so at most one step is needed.
  const a = parseIsoDate(anchor);
  const d = parseIsoDate(date);
  const monthDiff = (d.year - a.year) * 12 + (d.month - a.month);
  let n = Math.floor(monthDiff / months);
  while (compareIsoDates(nthRenewal(anchor, cycle, n), date) < 0) n++;
  return n;
}

/** The next renewal on or after `date` (a renewal due today counts as "next"). */
export function nextRenewal(anchor: IsoDate, cycle: BillingCycle, date: IsoDate): IsoDate {
  return nthRenewal(anchor, cycle, renewalIndexOnOrAfter(anchor, cycle, date));
}

/** All renewals in the inclusive range [from, to], in order. */
export function renewalsBetween(
  anchor: IsoDate,
  cycle: BillingCycle,
  from: IsoDate,
  to: IsoDate,
): IsoDate[] {
  const result: IsoDate[] = [];
  for (let n = renewalIndexOnOrAfter(anchor, cycle, from); ; n++) {
    const renewal = nthRenewal(anchor, cycle, n);
    if (compareIsoDates(renewal, to) > 0) return result;
    result.push(renewal);
  }
}

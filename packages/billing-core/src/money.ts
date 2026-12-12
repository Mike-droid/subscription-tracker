import { assertValidCycle, type BillingCycle } from './renewals.js';

/** Average number of days in a Gregorian year (accounts for leap years). */
const DAYS_PER_YEAR = 365.2425;

const PERIODS_PER_YEAR: Record<BillingCycle['unit'], number> = {
  day: DAYS_PER_YEAR,
  week: DAYS_PER_YEAR / 7,
  month: 12,
  year: 1,
};

/**
 * Average monthly cost, in minor units (cents), so subscriptions on different cycles can be
 * summed. Amounts are integers in minor units throughout to avoid floating-point money.
 */
export function monthlyEquivalent(amountMinor: number, cycle: BillingCycle): number {
  assertValidCycle(cycle);
  const periodsPerYear = PERIODS_PER_YEAR[cycle.unit] / cycle.interval;
  return Math.round((amountMinor * periodsPerYear) / 12);
}

/** Decimal places of a currency's minor unit: USD 2, JPY 0, KWD 3. */
export function currencyMinorDigits(currency: string): number {
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency });
  return formatter.resolvedOptions().maximumFractionDigits ?? 2;
}

/** Converts a major-unit amount (as typed by a user) to integer minor units: 15.99 USD -> 1599. */
export function toMinorUnits(amount: number, currency: string): number {
  return Math.round(amount * 10 ** currencyMinorDigits(currency));
}

/** Formats minor units as a localized currency string, e.g. 1599 USD -> "$15.99". */
export function formatMoney(amountMinor: number, currency: string, locale = 'en-US'): string {
  const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
  return formatter.format(amountMinor / 10 ** currencyMinorDigits(currency));
}

import { toMinorUnits, type CycleUnit } from '@subtracker/billing-core';
import type { NewSubscription } from './api';

/** Field names shared by AddSubscriptionForm and the parser below. */
export const FIELDS = {
  name: 'name',
  amount: 'amount',
  currency: 'currency',
  cycleInterval: 'cycleInterval',
  cycleUnit: 'cycleUnit',
  startDate: 'startDate',
  remindDaysBefore: 'remindDaysBefore',
} as const;

/** Turns the submitted form into an API payload. The API validates the values. */
export function parseSubscriptionForm(data: FormData): NewSubscription {
  const text = (field: string) => String(data.get(field) ?? '').trim();
  const currency = text(FIELDS.currency).toUpperCase();
  return {
    name: text(FIELDS.name),
    amountCents: toMinorUnits(Number(text(FIELDS.amount)), currency),
    currency,
    cycleUnit: text(FIELDS.cycleUnit) as CycleUnit,
    cycleInterval: Number(text(FIELDS.cycleInterval)),
    startDate: text(FIELDS.startDate),
    remindDaysBefore: Number(text(FIELDS.remindDaysBefore)),
  };
}

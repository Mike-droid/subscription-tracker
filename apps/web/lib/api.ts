import type { BillingCycle, CycleUnit } from '@subtracker/billing-core';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

// Mirrors apps/api/src/subscriptions/subscription.view.ts.
export interface Subscription {
  id: string;
  name: string;
  amountCents: number;
  currency: string;
  cycle: BillingCycle;
  startDate: string;
  remindDaysBefore: number;
  active: boolean;
  nextRenewal: string;
  daysUntilRenewal: number;
  monthlyCostCents: number;
}

export interface Summary {
  today: string;
  monthlyTotals: Record<string, number>;
  upcoming: Subscription[];
}

export interface NewSubscription {
  name: string;
  amountCents: number;
  currency: string;
  cycleUnit: CycleUnit;
  cycleInterval: number;
  startDate: string;
  remindDaysBefore: number;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
    const message = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
    throw new Error(message ?? `Request failed: ${res.status}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const api = {
  list: () => request<Subscription[]>('/subscriptions'),
  summary: (days = 30) => request<Summary>(`/subscriptions/summary?days=${days}`),
  create: (input: NewSubscription) =>
    request<Subscription>('/subscriptions', { method: 'POST', body: JSON.stringify(input) }),
  setActive: (id: string, active: boolean) =>
    request<Subscription>(`/subscriptions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    }),
  remove: (id: string) => request<void>(`/subscriptions/${id}`, { method: 'DELETE' }),
};

'use client';

import {
  CYCLE_UNITS,
  formatMoney,
  todayIn,
  type BillingCycle,
  type CycleUnit,
} from '@subtracker/billing-core';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { api, type Subscription, type Summary } from '@/lib/api';

const UPCOMING_DAYS = 30;
const ADJECTIVE: Record<CycleUnit, string> = {
  day: 'daily',
  week: 'weekly',
  month: 'monthly',
  year: 'yearly',
};

function cycleLabel({ unit, interval }: BillingCycle): string {
  return interval === 1 ? ADJECTIVE[unit] : `every ${interval} ${unit}s`;
}

function whenLabel(days: number): string {
  return days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
}

export default function HomePage() {
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([api.list(), api.summary(UPCOMING_DAYS)]);
      setSubs(list);
      setSummary(sum);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const run = (action: () => Promise<unknown>) => async () => {
    try {
      await action();
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const totals = Object.entries(summary?.monthlyTotals ?? {});

  return (
    <main>
      <header className="page-header">
        <div>
          <h1>Subscription Tracker</h1>
          <p className="muted">
            {totals.length === 0
              ? 'No active subscriptions'
              : totals.map(([cur, cents]) => formatMoney(cents, cur)).join(' + ') + ' / month'}
          </p>
        </div>
        <ThemeToggle />
      </header>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <section>
        <h2>Renewing in the next {UPCOMING_DAYS} days</h2>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : summary?.upcoming.length ? (
          <ul className="upcoming">
            {summary.upcoming.map((s) => (
              <li key={s.id} className={s.daysUntilRenewal <= s.remindDaysBefore ? 'soon' : ''}>
                <strong>{s.name}</strong>
                <span>{formatMoney(s.amountCents, s.currency)}</span>
                <span className="muted">
                  {s.nextRenewal} · {whenLabel(s.daysUntilRenewal)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Nothing renews soon.</p>
        )}
      </section>

      <section>
        <h2>All subscriptions</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Per month</th>
              <th>Next renewal</th>
              <th>Active</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s.id} className={s.active ? '' : 'inactive'}>
                <td>{s.name}</td>
                <td>
                  {formatMoney(s.amountCents, s.currency)} {cycleLabel(s.cycle)}
                </td>
                <td>{formatMoney(s.monthlyCostCents, s.currency)}</td>
                <td>{s.nextRenewal}</td>
                <td>
                  <input
                    type="checkbox"
                    aria-label={`${s.name} active`}
                    checked={s.active}
                    onChange={run(() => api.setActive(s.id, !s.active))}
                  />
                </td>
                <td>
                  <button className="link" onClick={run(() => api.remove(s.id))}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Add a subscription</h2>
        <AddSubscriptionForm onAdded={refresh} onError={setError} />
      </section>
    </main>
  );
}

function AddSubscriptionForm({
  onAdded,
  onError,
}: {
  onAdded: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSaving(true);
    try {
      await api.create({
        name: String(data.get('name')),
        amountCents: Math.round(Number(data.get('amount')) * 100),
        currency: String(data.get('currency')).toUpperCase(),
        cycleUnit: data.get('cycleUnit') as CycleUnit,
        cycleInterval: Number(data.get('cycleInterval')),
        startDate: String(data.get('startDate')),
        remindDaysBefore: Number(data.get('remindDaysBefore')),
      });
      form.reset();
      await onAdded();
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="add-form">
      <label>
        Name
        <input name="name" required maxLength={100} />
      </label>
      <label>
        Price
        <input name="amount" type="number" min="0" step="0.01" required />
      </label>
      <label>
        Currency
        <input name="currency" defaultValue="USD" pattern="[A-Za-z]{3}" required />
      </label>
      <label>
        Every
        <span className="row">
          <input name="cycleInterval" type="number" min="1" max="365" defaultValue="1" />
          <select name="cycleUnit" defaultValue="month">
            {CYCLE_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}(s)
              </option>
            ))}
          </select>
        </span>
      </label>
      <label>
        First billing date
        <input name="startDate" type="date" defaultValue={todayIn()} required />
      </label>
      <label>
        Remind days before
        <input name="remindDaysBefore" type="number" min="0" max="60" defaultValue="3" />
      </label>
      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Add'}
      </button>
    </form>
  );
}

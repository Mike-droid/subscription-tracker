'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type NewSubscription, type Subscription, type Summary } from '@/lib/api';
import { errorMessage } from '@/lib/errors';

export type LoadStatus = 'loading' | 'ready' | 'error';

export interface UseSubscriptions {
  status: LoadStatus;
  subscriptions: Subscription[];
  summary: Summary | null;
  /** Last failed load or action, cleared on the next success. */
  error: string | null;
  /** Throws on failure so the caller (e.g. a form) can show the error in place. */
  create: (input: NewSubscription) => Promise<void>;
  setActive: (id: string, active: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

/** Loads subscriptions + summary and exposes mutations that refresh both afterwards. */
export function useSubscriptions(upcomingDays: number): UseSubscriptions {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [list, sum] = await Promise.all([api.list(), api.summary(upcomingDays)]);
    setSubscriptions(list);
    setSummary(sum);
    setStatus('ready');
    setError(null);
  }, [upcomingDays]);

  useEffect(() => {
    let cancelled = false;
    load().catch((e: unknown) => {
      if (cancelled) return;
      setStatus('error');
      setError(errorMessage(e));
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  /** Runs a mutation, then reloads. Errors are surfaced through `error`. */
  const mutate = useCallback(
    async (action: () => Promise<unknown>) => {
      try {
        await action();
        await load();
      } catch (e) {
        setError(errorMessage(e));
      }
    },
    [load],
  );

  const create = useCallback(
    async (input: NewSubscription) => {
      await api.create(input); // not caught: the form shows validation errors next to itself
      await load().catch((e: unknown) => setError(errorMessage(e)));
    },
    [load],
  );

  const setActive = useCallback(
    (id: string, active: boolean) => mutate(() => api.setActive(id, active)),
    [mutate],
  );

  const remove = useCallback((id: string) => mutate(() => api.remove(id)), [mutate]);

  return { status, subscriptions, summary, error, create, setActive, remove };
}

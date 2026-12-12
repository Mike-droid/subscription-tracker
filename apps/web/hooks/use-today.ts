'use client';

import { todayIn } from '@subtracker/billing-core';
import { useSyncExternalStore } from 'react';

const noSubscription = () => () => {};

function localToday(): string {
  return todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone);
}

/**
 * Today's date in the browser's timezone, as YYYY-MM-DD.
 *
 * Returns '' while prerendering: the static export is built once, so a date computed at build
 * time would be stale (and in the build machine's timezone).
 */
export function useToday(): string {
  return useSyncExternalStore(noSubscription, localToday, () => '');
}

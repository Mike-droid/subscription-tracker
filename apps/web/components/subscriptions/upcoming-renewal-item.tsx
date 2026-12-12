import { formatMoney } from '@subtracker/billing-core';
import type { Subscription } from '@/lib/api';
import { cn } from '@/lib/cn';
import { relativeDaysLabel } from '@/lib/format';

export interface UpcomingRenewalItemProps {
  subscription: Subscription;
}

export function UpcomingRenewalItem({ subscription: s }: UpcomingRenewalItemProps) {
  // Highlighted once the renewal is inside the subscription's reminder window.
  const isDueSoon = s.daysUntilRenewal <= s.remindDaysBefore;
  return (
    <li
      className={cn(
        'grid grid-cols-[1fr_auto_auto] gap-4 rounded-card border px-3 py-2.5',
        isDueSoon ? 'border-transparent bg-warning-bg' : 'border-border bg-surface',
      )}
    >
      <strong>{s.name}</strong>
      <span>{formatMoney(s.amountCents, s.currency)}</span>
      <span className={isDueSoon ? 'font-medium text-warning' : 'text-text-muted'}>
        <time dateTime={s.nextRenewal}>{s.nextRenewal}</time> ·{' '}
        {relativeDaysLabel(s.daysUntilRenewal)}
      </span>
    </li>
  );
}

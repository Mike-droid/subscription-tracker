import { MutedText } from '@/components/ui/muted-text';
import type { Subscription } from '@/lib/api';
import { UpcomingRenewalItem } from './upcoming-renewal-item';

export interface UpcomingRenewalsProps {
  /** Already filtered and sorted, soonest first. */
  subscriptions: Subscription[];
}

export function UpcomingRenewals({ subscriptions }: UpcomingRenewalsProps) {
  if (subscriptions.length === 0) return <MutedText>Nothing renews soon.</MutedText>;
  return (
    <ul className="grid gap-2">
      {subscriptions.map((s) => (
        <UpcomingRenewalItem key={s.id} subscription={s} />
      ))}
    </ul>
  );
}

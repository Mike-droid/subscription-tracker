import { MutedText } from '@/components/ui/muted-text';
import type { Subscription } from '@/lib/api';
import { cn } from '@/lib/cn';
import { CELL, SubscriptionRow, type SubscriptionRowProps } from './subscription-row';

const HEADER_CELL = cn(CELL, 'font-medium text-text-muted');

export interface SubscriptionTableProps extends Pick<
  SubscriptionRowProps,
  'onToggleActive' | 'onDelete'
> {
  subscriptions: Subscription[];
}

export function SubscriptionTable({ subscriptions, ...handlers }: SubscriptionTableProps) {
  if (subscriptions.length === 0) {
    return <MutedText>No subscriptions yet. Add your first one below.</MutedText>;
  }
  return (
    <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-card border border-border bg-surface">
      <thead>
        <tr>
          <th scope="col" className={HEADER_CELL}>
            Name
          </th>
          <th scope="col" className={HEADER_CELL}>
            Price
          </th>
          <th scope="col" className={HEADER_CELL}>
            Per month
          </th>
          <th scope="col" className={HEADER_CELL}>
            Next renewal
          </th>
          <th scope="col" className={HEADER_CELL}>
            Active
          </th>
          <th scope="col" className={HEADER_CELL}>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {subscriptions.map((s) => (
          <SubscriptionRow key={s.id} subscription={s} {...handlers} />
        ))}
      </tbody>
    </table>
  );
}

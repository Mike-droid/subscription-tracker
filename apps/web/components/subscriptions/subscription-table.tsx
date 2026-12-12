import { MutedText } from '@/components/ui/muted-text';
import type { Subscription } from '@/lib/api';
import { SubscriptionRow, type SubscriptionRowProps } from './subscription-row';
import styles from './subscription-table.module.css';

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
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Price</th>
          <th scope="col">Per month</th>
          <th scope="col">Next renewal</th>
          <th scope="col">Active</th>
          <th scope="col">
            <span className={styles.visuallyHidden}>Actions</span>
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

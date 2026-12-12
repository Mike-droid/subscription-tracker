import { formatMoney } from '@subtracker/billing-core';
import type { Subscription } from '@/lib/api';
import { cx } from '@/lib/cx';
import { relativeDaysLabel } from '@/lib/format';
import styles from './upcoming-renewals.module.css';

export interface UpcomingRenewalItemProps {
  subscription: Subscription;
}

export function UpcomingRenewalItem({ subscription: s }: UpcomingRenewalItemProps) {
  // Highlighted once the renewal is inside the subscription's reminder window.
  const isDueSoon = s.daysUntilRenewal <= s.remindDaysBefore;
  return (
    <li className={cx(styles.item, isDueSoon && styles.dueSoon)}>
      <strong>{s.name}</strong>
      <span>{formatMoney(s.amountCents, s.currency)}</span>
      <span className={styles.when}>
        <time dateTime={s.nextRenewal}>{s.nextRenewal}</time> ·{' '}
        {relativeDaysLabel(s.daysUntilRenewal)}
      </span>
    </li>
  );
}

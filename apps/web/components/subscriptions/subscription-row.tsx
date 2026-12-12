import { formatMoney } from '@subtracker/billing-core';
import { Button } from '@/components/ui/button';
import type { Subscription } from '@/lib/api';
import { cycleLabel } from '@/lib/format';
import styles from './subscription-table.module.css';

export interface SubscriptionRowProps {
  subscription: Subscription;
  onToggleActive: (subscription: Subscription) => void;
  onDelete: (subscription: Subscription) => void;
}

export function SubscriptionRow({
  subscription: s,
  onToggleActive,
  onDelete,
}: SubscriptionRowProps) {
  return (
    <tr className={s.active ? undefined : styles.inactive}>
      <td>{s.name}</td>
      <td>
        {formatMoney(s.amountCents, s.currency)} {cycleLabel(s.cycle)}
      </td>
      <td>{formatMoney(s.monthlyCostCents, s.currency)}</td>
      <td>
        <time dateTime={s.nextRenewal}>{s.nextRenewal}</time>
      </td>
      <td>
        <input
          type="checkbox"
          className={styles.checkbox}
          aria-label={`${s.name} active`}
          checked={s.active}
          onChange={() => onToggleActive(s)}
        />
      </td>
      <td>
        <Button variant="danger-link" aria-label={`Delete ${s.name}`} onClick={() => onDelete(s)}>
          Delete
        </Button>
      </td>
    </tr>
  );
}

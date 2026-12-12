import { formatMoney } from '@subtracker/billing-core';
import { Button } from '@/components/ui/button';
import type { Subscription } from '@/lib/api';
import { cn } from '@/lib/cn';
import { cycleLabel } from '@/lib/format';

/** Shared by header and body cells so the columns line up. */
export const CELL = 'border-b border-border px-3 py-2 text-left';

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
    <tr className={cn('last:*:border-b-0', !s.active && 'text-text-muted line-through')}>
      <td className={CELL}>{s.name}</td>
      <td className={CELL}>
        {formatMoney(s.amountCents, s.currency)} {cycleLabel(s.cycle)}
      </td>
      <td className={CELL}>{formatMoney(s.monthlyCostCents, s.currency)}</td>
      <td className={CELL}>
        <time dateTime={s.nextRenewal}>{s.nextRenewal}</time>
      </td>
      <td className={CELL}>
        <input
          type="checkbox"
          className="accent-primary"
          aria-label={`${s.name} active`}
          checked={s.active}
          onChange={() => onToggleActive(s)}
        />
      </td>
      <td className={CELL}>
        <Button variant="danger-link" aria-label={`Delete ${s.name}`} onClick={() => onDelete(s)}>
          Delete
        </Button>
      </td>
    </tr>
  );
}

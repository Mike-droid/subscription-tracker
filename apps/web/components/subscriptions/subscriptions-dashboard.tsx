'use client';

import type { ReactNode } from 'react';
import { Alert } from '@/components/ui/alert';
import { MutedText } from '@/components/ui/muted-text';
import { Section } from '@/components/ui/section';
import { useSubscriptions, type LoadStatus } from '@/hooks/use-subscriptions';
import { useToday } from '@/hooks/use-today';
import { AddSubscriptionForm } from './add-subscription-form';
import { MonthlyTotal } from './monthly-total';
import { SubscriptionTable } from './subscription-table';
import { UpcomingRenewals } from './upcoming-renewals';

const UPCOMING_DAYS = 30;

/** Shows loading / failure placeholders until data is ready. */
function whenReady(status: LoadStatus, content: () => ReactNode): ReactNode {
  if (status === 'loading') return <MutedText>Loading…</MutedText>;
  if (status === 'error') return <MutedText>Couldn&apos;t load subscriptions.</MutedText>;
  return content();
}

/**
 * The only component that knows about the API: it owns the data (via useSubscriptions) and
 * wires it into presentational components, which only take props and emit callbacks.
 */
export function SubscriptionsDashboard() {
  const { status, subscriptions, summary, error, create, setActive, remove } =
    useSubscriptions(UPCOMING_DAYS);
  const today = useToday();

  return (
    <>
      {summary && <MonthlyTotal totals={summary.monthlyTotals} />}
      {error && <Alert>{error}</Alert>}

      <Section title={`Renewing in the next ${UPCOMING_DAYS} days`}>
        {whenReady(status, () => (
          <UpcomingRenewals subscriptions={summary?.upcoming ?? []} />
        ))}
      </Section>

      <Section title="All subscriptions">
        {whenReady(status, () => (
          <SubscriptionTable
            subscriptions={subscriptions}
            onToggleActive={(s) => setActive(s.id, !s.active)}
            onDelete={(s) => remove(s.id)}
          />
        ))}
      </Section>

      <Section title="Add a subscription">
        <AddSubscriptionForm onSubmit={create} defaultStartDate={today} />
      </Section>
    </>
  );
}

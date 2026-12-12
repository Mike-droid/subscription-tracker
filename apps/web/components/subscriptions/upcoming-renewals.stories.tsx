import preview from '../../.storybook/preview';
import { SUBSCRIPTIONS } from './subscription.fixtures';
import { UpcomingRenewals } from './upcoming-renewals';

const meta = preview.meta({
  title: 'Subscriptions/UpcomingRenewals',
  component: UpcomingRenewals,
  tags: ['autodocs'],
  args: {
    subscriptions: SUBSCRIPTIONS.filter((s) => s.active && s.daysUntilRenewal <= 30),
  },
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { subscriptions: [] } });

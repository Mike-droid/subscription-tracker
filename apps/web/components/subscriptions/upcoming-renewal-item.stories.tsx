import preview from '../../.storybook/preview';
import { makeSubscription } from './subscription.fixtures';
import { UpcomingRenewalItem } from './upcoming-renewal-item';

const meta = preview.meta({
  title: 'Subscriptions/UpcomingRenewalItem',
  component: UpcomingRenewalItem,
  tags: ['autodocs'],
  // A <li> must live inside a list to be valid (and to pass the a11y checks).
  decorators: [
    (Story) => (
      <ul className="grid gap-2">
        <Story />
      </ul>
    ),
  ],
});

/** Inside the reminder window: highlighted. */
export const DueSoon = meta.story({
  args: { subscription: makeSubscription({ daysUntilRenewal: 2, remindDaysBefore: 3 }) },
});

export const DueToday = meta.story({
  args: {
    subscription: makeSubscription({ nextRenewal: '2026-12-12', daysUntilRenewal: 0 }),
  },
});

export const Later = meta.story({
  args: {
    subscription: makeSubscription({ nextRenewal: '2026-12-21', daysUntilRenewal: 9 }),
  },
});

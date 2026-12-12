import { expect, fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import { SubscriptionRow } from './subscription-row';
import { makeSubscription } from './subscription.fixtures';

const meta = preview.meta({
  title: 'Subscriptions/SubscriptionRow',
  component: SubscriptionRow,
  tags: ['autodocs'],
  args: { subscription: makeSubscription(), onToggleActive: fn(), onDelete: fn() },
  // A <tr> must live inside a table to be valid; same surface as SubscriptionTable.
  decorators: [
    (Story) => (
      <table className="w-full bg-surface">
        <tbody>
          <Story />
        </tbody>
      </table>
    ),
  ],
});

export const Active = meta.story({});

export const Inactive = meta.story({
  args: { subscription: makeSubscription({ active: false }) },
});

export const TogglingReportsTheSubscription = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Streaming active' }));
    await expect(args.onToggleActive).toHaveBeenCalledWith(args.subscription);
  },
});

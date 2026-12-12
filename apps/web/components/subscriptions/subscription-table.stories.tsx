import { expect, fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import { SUBSCRIPTIONS } from './subscription.fixtures';
import { SubscriptionTable } from './subscription-table';

const meta = preview.meta({
  title: 'Subscriptions/SubscriptionTable',
  component: SubscriptionTable,
  tags: ['autodocs'],
  args: { subscriptions: SUBSCRIPTIONS, onToggleActive: fn(), onDelete: fn() },
});

export const Default = meta.story({});

export const Empty = meta.story({ args: { subscriptions: [] } });

export const DeleteTargetsTheRightRow = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete Music' }));
    await expect(args.onDelete).toHaveBeenCalledOnce();
    await expect(args.onDelete).toHaveBeenCalledWith(expect.objectContaining({ name: 'Music' }));
  },
});

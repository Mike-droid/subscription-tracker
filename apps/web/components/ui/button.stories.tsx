import { expect, fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import { Button } from './button';

const meta = preview.meta({
  title: 'UI/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Add', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger-link'] },
  },
});

export const Primary = meta.story({});

export const Secondary = meta.story({ args: { variant: 'secondary', children: 'Cancel' } });

export const DangerLink = meta.story({ args: { variant: 'danger-link', children: 'Delete' } });

export const Disabled = meta.story({ args: { disabled: true, children: 'Saving…' } });

export const ClickCallsOnClick = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Add' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

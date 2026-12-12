import preview from '../../.storybook/preview';
import { MutedText } from './muted-text';

const meta = preview.meta({
  title: 'UI/MutedText',
  component: MutedText,
  tags: ['autodocs'],
  args: { children: 'Loading…' },
});

export const Default = meta.story({});

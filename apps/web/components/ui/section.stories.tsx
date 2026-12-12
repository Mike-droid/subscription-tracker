import preview from '../../.storybook/preview';
import { MutedText } from './muted-text';
import { Section } from './section';

const meta = preview.meta({
  title: 'UI/Section',
  component: Section,
  tags: ['autodocs'],
  args: {
    title: 'Renewing in the next 30 days',
    children: <MutedText>Nothing renews soon.</MutedText>,
  },
});

export const Default = meta.story({});

import preview from '../../.storybook/preview';
import { ThemeToggle } from '../theme/theme-toggle';
import { PageHeader } from './page-header';

const meta = preview.meta({
  title: 'Layout/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
  args: { title: 'Subscription Tracker' },
});

export const WithActions = meta.story({ args: { actions: <ThemeToggle /> } });

export const TitleOnly = meta.story({});

import preview from '../../.storybook/preview';
import { ThemeToggle } from './theme-toggle';

/**
 * Toggles data-theme on <html> and remembers the choice in localStorage.
 * In Storybook, prefer the toolbar's theme switch to preview other components in both themes.
 */
const meta = preview.meta({
  title: 'Theme/ThemeToggle',
  component: ThemeToggle,
  tags: ['autodocs'],
});

export const Default = meta.story({});

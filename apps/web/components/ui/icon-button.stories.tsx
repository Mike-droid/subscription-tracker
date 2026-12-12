import { fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import { IconButton } from './icon-button';
import { MoonIcon, SunIcon } from './icons';

const meta = preview.meta({
  title: 'UI/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  args: { label: 'Switch to dark mode', icon: <MoonIcon />, onClick: fn() },
});

export const Secondary = meta.story({});

export const Primary = meta.story({
  args: { variant: 'primary', label: 'Switch to light mode', icon: <SunIcon /> },
});

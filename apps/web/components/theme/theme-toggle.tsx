'use client';

import { IconButton } from '@/components/ui/icon-button';
import { MoonIcon, SunIcon } from '@/components/ui/icons';
import { useTheme } from './use-theme';

const LABEL = {
  dark: 'Switch to light mode',
  light: 'Switch to dark mode',
} as const;

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <IconButton
      label={theme ? LABEL[theme] : 'Toggle theme'}
      icon={theme === 'dark' ? <SunIcon /> : theme === 'light' ? <MoonIcon /> : null}
      onClick={toggle}
    />
  );
}

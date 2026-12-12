'use client';

import { useCallback, useLayoutEffect, useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY, type Theme } from '@/lib/theme';

const CHANGE_EVENT = 'themechange';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null; // storage blocked (e.g. some private modes)
  }
}

/** The theme actually on screen: the saved choice, otherwise the system setting. */
function activeTheme(): Theme {
  return savedTheme() ?? (window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light');
}

function applyTheme(theme: Theme | null) {
  if (theme) document.documentElement.setAttribute('data-theme', theme);
  else document.documentElement.removeAttribute('data-theme');
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  // Keep other open tabs in sync when the choice changes in one of them.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    applyTheme(savedTheme());
    onChange();
  };
  media.addEventListener('change', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export interface UseTheme {
  /** null while prerendering/hydrating: the server cannot know the theme. */
  theme: Theme | null;
  toggle: () => void;
}

/**
 * Light/dark theme backed by localStorage and the `data-theme` attribute on <html>.
 * The initial attribute is set before paint by THEME_INIT_SCRIPT in the root layout.
 */
export function useTheme(): UseTheme {
  const theme = useSyncExternalStore(subscribe, activeTheme, () => null);

  // In development, React Strict Mode's remount clears the attribute the inline script set on
  // <html>; re-apply it before paint. No-op in production builds.
  useLayoutEffect(() => {
    const saved = savedTheme();
    if (saved) applyTheme(saved);
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = activeTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Not persisted, but still switch for this page view.
    }
    applyTheme(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { theme, toggle };
}

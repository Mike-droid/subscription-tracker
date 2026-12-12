// Shared by the root layout (server) and ThemeToggle (client). Plain module, no 'use client',
// so the layout can import the script string.

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

/**
 * Runs in <head> while the HTML is parsed, before first paint: applies the saved theme so the
 * page never flashes the wrong colors. With nothing saved, no attribute is set and the CSS
 * follows the system setting (prefers-color-scheme).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

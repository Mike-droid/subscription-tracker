import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonThemes, { withThemeByDataAttribute } from '@storybook/addon-themes';
import { definePreview } from '@storybook/nextjs-vite';
// Tailwind + the palette tokens, processed by the same postcss.config.mjs as the app.
import '../app/globals.css';

// Set per Vitest project (see vitest.config.ts) so every story is tested in both palettes.
// Unset in the Storybook UI, where the toolbar switch controls the theme.
const testTheme = import.meta.env.VITE_STORYBOOK_THEME;

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonThemes()],
  // Toolbar switch that sets data-theme on <html>, exactly like the app's ThemeToggle,
  // so every story can be checked in both palettes.
  decorators: [
    withThemeByDataAttribute({
      themes: { light: 'light', dark: 'dark' },
      defaultTheme: 'light',
      attributeName: 'data-theme',
    }),
  ],
  initialGlobals: testTheme ? { theme: testTheme } : {},
  parameters: {
    layout: 'padded',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // Accessibility violations fail the story's test (in both themes).
      test: 'error',
    },
  },
});

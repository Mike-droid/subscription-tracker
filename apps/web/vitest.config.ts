import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Test projects, all run by `pnpm test`:
//   unit            - plain functions in lib/, in Node (fast)
//   storybook-light - every story rendered in headless Chromium: it must render without
//   storybook-dark    errors, pass its play() interactions and the axe accessibility checks,
//                     once per palette (the theme is injected into .storybook/preview.tsx).
// Run one with: pnpm vitest --project=storybook-dark
function storybookProject(theme: 'light' | 'dark') {
  return {
    extends: true,
    plugins: [
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({ configDir: path.join(import.meta.dirname, '.storybook') }),
    ],
    define: {
      'import.meta.env.VITE_STORYBOOK_THEME': JSON.stringify(theme),
    },
    test: {
      name: `storybook-${theme}`,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright({}),
        instances: [{ browser: 'chromium' as const }],
      },
    },
  };
}

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['lib/**/*.test.ts'],
          environment: 'node',
        },
      },
      storybookProject('light'),
      storybookProject('dark'),
    ],
  },
});

import { defineMain } from '@storybook/nextjs-vite/node';

export default defineMain({
  // Stories live next to their components: components/ui/button.stories.tsx, ...
  stories: ['../components/**/*.mdx', '../components/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    '@storybook/addon-themes',
    '@storybook/addon-vitest',
  ],
  framework: '@storybook/nextjs-vite',
  core: { disableTelemetry: true },
});

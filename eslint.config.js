import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/out/**',
      '**/generated/**',
      '**/next-env.d.ts',
      '**/storybook-static/**',
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  // Story rules (CSF conventions, play-function hygiene) for *.stories.* files.
  storybook.configs['flat/recommended'],
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },
  // Type-aware rules for TypeScript. projectService checks each file against its nearest
  // tsconfig.json, so new packages need no extra config here.
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Catch @deprecated APIs (e.g. React's FormEvent) in lint and CI, not just in the editor.
      '@typescript-eslint/no-deprecated': 'error',
    },
  },
);

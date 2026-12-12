// Vite injects import.meta.env; only the variable used by preview.tsx is declared here
// (not the full vite/client types, which would clash with Next.js' own module types).
interface ImportMetaEnv {
  readonly VITE_STORYBOOK_THEME?: 'light' | 'dark';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

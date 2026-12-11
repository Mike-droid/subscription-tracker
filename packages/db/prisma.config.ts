import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// On the host, read the repo-root .env. In containers, compose sets the variables instead.
const rootEnv = '../../.env';
if (!process.env.DATABASE_URL && existsSync(rootEnv)) process.loadEnvFile(rootEnv);

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node dist/seed.js',
  },
  datasource: {
    // Not required for `prisma generate`, so fall back to empty instead of failing.
    url: process.env.DATABASE_URL ?? '',
  },
});

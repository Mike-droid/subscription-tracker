# 0001. TypeScript monorepo with pnpm workspaces

- Status: accepted
- Date: 2026-12-11

## Context

The project has a web frontend, an API and a scheduled reminder job. All three need the same
renewal-date and money logic, and getting that logic subtly different in two places (for
example, how a Jan 31 monthly plan renews in February) would be a real bug.

## Decision

Use TypeScript everywhere (Next.js, NestJS, Node job) in one pnpm workspace. Shared logic
lives in `packages/billing-core`, a dependency-free package of pure functions, and the database
layer in `packages/db`.

## Consequences

- One language, one lint/test/format setup, one lockfile.
- `billing-core` is written and tested once, and the UI can use it directly.
- Internal packages are compiled to `dist/` and must be built before their consumers;
  `pnpm -r build` handles the order.
- NestJS 12 is ESM-only, so the whole repo is ESM (`"type": "module"`, `.js` import suffixes).

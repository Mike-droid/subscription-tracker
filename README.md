# Subscription Tracker

Track recurring subscriptions, see what they cost per month, and get an email before each one
renews.

A full-stack TypeScript monorepo: Next.js frontend, NestJS API, PostgreSQL via Prisma, a
scheduled reminder job, all running in Docker. It is built to move to AWS (ECS, RDS, Lambda,
S3/CloudFront, SES) without changing application code.

## Highlights

- **Correct renewal dates.** A plan started Jan 31 renews Feb 28, then Mar 31, never drifting
  to the 28th. Leap days, timezones and multi-month cycles are covered by
  [property-based tests](packages/billing-core/src/renewals.test.ts).
- **One source of truth.** Renewal and money logic lives in
  [`packages/billing-core`](packages/billing-core), pure functions shared by web, API and job.
- **Idempotent reminders.** A unique `(subscription, renewal_date)` key means reruns and missed
  days never send duplicates or skip reminders.
- **Production-shaped local setup.** One multi-target [`Dockerfile`](Dockerfile), small
  per-service images, migrations as a one-off container, CI that boots the whole stack.

## Stack

| Layer    | Tech                                                                       |
| -------- | -------------------------------------------------------------------------- |
| Frontend | Next.js 16 (static export), React 19, Tailwind CSS 4                       |
| API      | NestJS 12, class-validator                                                 |
| Data     | PostgreSQL 18, Prisma 7                                                    |
| Jobs     | Node 24 (Lambda-shaped handler), Nodemailer → Mailpit                      |
| Tooling  | pnpm workspaces, TypeScript 6, Vitest, fast-check, ESLint, Storybook 11    |
| Infra    | Docker Compose, GitHub Actions; Terraform + AWS [planned](infra/README.md) |

## Quick start

Requires Docker and Node 24, with pnpm enabled once via `corepack enable`.

```bash
make install   # pnpm install + .env
make up        # build and start everything
```

- App: http://localhost:3000
- API: http://localhost:3001/subscriptions
- Inbox (caught emails): http://localhost:8025

```bash
make reminders # run the daily reminder job once, then check the inbox
make down      # stop (make reset also wipes the database)
```

### Hot-reload development

```bash
make dev       # Postgres + Mailpit in Docker; api and web on the host with watch mode
make check     # lint, format, typecheck, test (same as CI)
```

### Components (Storybook)

```bash
make storybook # http://localhost:6006
```

Every UI component has stories next to it (`*.stories.tsx`), with autodocs, an accessibility
panel and a light/dark toolbar switch. Interactive stories include `play` functions that click
and type like a user and assert on the result (Interactions panel). No API or database needed.

`pnpm test` also runs every story as a test in headless Chromium
([Storybook Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)):
each must render, pass its `play` function and pass axe accessibility checks, in both the
light and dark theme. First run needs
the browser: `pnpm --filter @subtracker/web exec playwright install chromium`.

Postgres is published on host port `55432` to avoid clashing with a local install; override
with `POSTGRES_HOST_PORT`.

## Repository layout

```
apps/
  web/                 Next.js UI
  api/                 NestJS REST API
services/
  reminders/           daily renewal reminder job
packages/
  billing-core/        renewal dates + money, fully tested, no dependencies
  db/                  Prisma schema, migrations, client, seed
infra/                 Terraform plan for AWS (not deployed yet)
docs/
  architecture.md      diagram, AWS mapping, flows
  adr/                 architecture decision records
```

## Docs

- [Architecture](docs/architecture.md)
- [ADR 0001: TypeScript monorepo](docs/adr/0001-typescript-monorepo.md)
- [ADR 0002: Local-first, AWS later](docs/adr/0002-local-first.md)
- [ADR 0003: Store the anchor, derive renewal dates](docs/adr/0003-derive-renewal-dates.md)

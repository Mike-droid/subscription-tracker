# Architecture

## Today: local, $0

Everything runs with `docker compose`. Each container stands in for the AWS service it will
become, so moving to AWS replaces infrastructure, not application code.

```mermaid
flowchart LR
  browser([Browser])
  subgraph compose[docker compose]
    web[web<br/>nginx + Next.js static export]
    api[api<br/>NestJS]
    migrate[migrate<br/>prisma migrate deploy]
    reminders[reminders<br/>daily job]
    pg[(postgres)]
    mail[mailpit<br/>SMTP catcher]
  end
  browser -->|:3000| web
  browser -->|:3001 REST| api
  api --> pg
  migrate -->|before api starts| pg
  reminders --> pg
  reminders -->|SMTP| mail
  browser -->|:8025 inbox UI| mail
```

| Local container | Planned AWS service            | Notes                                              |
| --------------- | ------------------------------ | -------------------------------------------------- |
| `web`           | S3 + CloudFront                | `next build` with `output: 'export'`: static files |
| `api`           | ECS Fargate behind an ALB      | Same image, pushed to ECR                          |
| `migrate`       | One-off ECS task before deploy | Same image                                         |
| `reminders`     | Lambda + EventBridge Scheduler | `handler.ts` already has the Lambda signature      |
| `postgres`      | RDS PostgreSQL                 |                                                    |
| `mailpit`       | SES                            | Swap `SmtpMailer` for an SES `Mailer`              |
| `.env`          | Secrets Manager / SSM          |                                                    |

## Code layout

```
apps/web               Next.js UI. Talks to the API over HTTP only.
apps/api               NestJS REST API. Validates input, scopes data to the caller.
services/reminders     Reminder job. Lambda-shaped handler + local runner.
packages/billing-core  Pure functions: dates, renewals, money. No I/O. Used by all three.
packages/db            Prisma schema, migrations, generated client, seed.
```

Dependency direction: `apps/*` and `services/*` depend on `packages/*`, never the other way,
and `billing-core` depends on nothing.

## Key flows

**Listing subscriptions.** The API loads rows, then derives `nextRenewal`, `daysUntilRenewal`
and `monthlyCostCents` with `billing-core`, using "today" in the user's timezone. Nothing
derived is stored (see [ADR 0003](adr/0003-derive-renewal-dates.md)).

**Reminders.** For each active subscription the job computes the next renewal; if it falls
within `remindDaysBefore`, it inserts a `reminder_logs` row keyed by
`(subscription_id, renewal_date)` and then sends the email. The unique key makes the job
idempotent: reruns and missed days are both safe. If sending fails, the row is deleted so the
next run retries.

## API

| Method | Path                           | Description                                 |
| ------ | ------------------------------ | ------------------------------------------- |
| GET    | `/health`                      | Liveness + database check                   |
| GET    | `/subscriptions`               | All subscriptions with derived fields       |
| GET    | `/subscriptions/summary?days=` | Monthly totals per currency + upcoming list |
| POST   | `/subscriptions`               | Create                                      |
| PATCH  | `/subscriptions/:id`           | Partial update                              |
| DELETE | `/subscriptions/:id`           | Delete                                      |

## Known gaps (next steps)

- **Auth.** Every request acts as a demo user via `CurrentUserService`. Real auth (e.g. Cognito
  JWT guard) only needs to change that class.
- **Shared API types.** `apps/web/lib/api.ts` mirrors the API's view types by hand; a shared
  contracts package or OpenAPI generation would remove the duplication.
- **Web tests.** None yet; Playwright against the compose stack is the natural fit.
- **Reminder query** loads all active subscriptions; fine at this size, would need paging at scale.

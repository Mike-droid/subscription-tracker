# 0002. Local-first, AWS later

- Status: accepted
- Date: 2026-12-11

## Context

The goal is a portfolio project that demonstrates frontend, backend, database, Docker, IaC and
AWS, without ongoing cloud cost. An always-on AWS environment (RDS, ALB, Fargate, NAT) costs
roughly $40-60 per month.

## Decision

Build and run everything locally with Docker Compose first. Each container maps one-to-one to
its future AWS service (see [architecture](../architecture.md)), and application code reaches
infrastructure only through narrow seams:

- configuration through environment variables,
- email through the `Mailer` interface (SMTP to Mailpit now, SES later),
- the reminder job through a Lambda-shaped `handler()`,
- the frontend as a static export (S3 + CloudFront later, no Node server needed).

Terraform for AWS is deferred; `infra/` documents the plan.

## Consequences

- $0 to run; anyone can clone and `make up`.
- Moving to AWS adds infrastructure code and a SES `Mailer`; it should not touch business logic.
- Until then, the IaC and AWS parts of the portfolio are a plan, not running code.

# Infrastructure (planned)

Nothing here is deployed yet: the project runs locally for $0 (see
[ADR 0002](../docs/adr/0002-local-first.md)). This is the plan for the Terraform code.

```
infra/
├── bootstrap/        # S3 bucket for Terraform state, GitHub OIDC provider + deploy role
├── modules/
│   ├── network/      # VPC, public/private subnets (no NAT gateway: VPC endpoints instead)
│   ├── database/     # RDS PostgreSQL
│   ├── ecr/          # one repository per Dockerfile target: api, migrate, reminders
│   ├── ecs_service/  # Fargate service + ALB for the api; task definition for migrate
│   ├── cdn/          # S3 + CloudFront for the web static export
│   ├── scheduler/    # EventBridge Scheduler -> reminders Lambda (container image)
│   ├── ses/          # sending identity
│   ├── secrets/      # DATABASE_URL etc. in Secrets Manager
│   └── monitoring/   # log groups, alarms
└── envs/
    └── dev/          # the only environment that would actually be applied
```

Before applying anything:

- Use GitHub OIDC for CI, not long-lived AWS access keys.
- Set an AWS Budget alert.
- `terraform destroy` when the demo is not needed.
- SES starts in sandbox mode: it only sends to verified addresses until production access is
  granted.

Until then, CI can still run `terraform fmt -check` and `terraform validate`, which need no
AWS account.

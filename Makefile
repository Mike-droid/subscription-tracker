PNPM ?= pnpm
export COREPACK_ENABLE_DOWNLOAD_PROMPT := 0

.DEFAULT_GOAL := help
.PHONY: help install up down reset logs dev deps migration reminders storybook check build

help: ## List targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "}; {printf "  %-12s %s\n", $$1, $$2}'

install: ## Install dependencies and create .env
	$(PNPM) install
	@test -f .env || cp .env.example .env

# --- everything in Docker (production-like) ---
up: ## Build and start the full stack: web :3000, api :3001, mail UI :8025
	docker compose up -d --build --wait

down: ## Stop the stack (keeps data)
	docker compose down

reset: ## Stop the stack and DELETE the local database volume
	docker compose down -v

logs: ## Follow container logs
	docker compose logs -f

reminders: ## Run the reminder job once (emails appear at http://localhost:8025)
	docker compose run --rm --build reminders

# --- apps on the host with hot reload, Postgres and Mailpit in Docker ---
deps: ## Start only Postgres and Mailpit, then apply migrations and seed
	docker compose up -d --wait postgres mailpit
	$(PNPM) --filter "./packages/**" build
	$(PNPM) --filter @subtracker/db migrate:deploy
	$(PNPM) --filter @subtracker/db seed

dev: deps ## Run api and web with hot reload on the host
	$(PNPM) --filter @subtracker/api --filter @subtracker/web --filter "./packages/**" --parallel dev

storybook: ## Component workshop at http://localhost:6006 (no API or database needed)
	$(PNPM) --filter "./packages/**" build
	$(PNPM) --filter @subtracker/web storybook

migration: ## Create a migration after editing schema.prisma: make migration name=add_x
	$(PNPM) --filter @subtracker/db exec prisma migrate dev --name $(name)

# --- quality ---
build: ## Build every package
	$(PNPM) build

check: build ## Lint, format check, typecheck, test and build Storybook (what CI runs)
	$(PNPM) lint
	$(PNPM) format:check
	$(PNPM) typecheck
	$(PNPM) test
	$(PNPM) --filter @subtracker/web build-storybook --quiet

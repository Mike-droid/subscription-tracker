# syntax=docker/dockerfile:1
# One Dockerfile, one image per deployable (pick with --target / compose `target:`).
# The workspace is installed and built once; each runtime stage gets only its own
# production dependencies via `pnpm deploy`.

ARG NODE_IMAGE=node:24-alpine

# ---------- shared build stages ----------
FROM ${NODE_IMAGE} AS base
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    PNPM_CONFIG_STORE_DIR=/pnpm/store \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /repo

FROM base AS deps
# Only the lockfile: this layer is reused until dependencies change.
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm fetch --frozen-lockfile

FROM deps AS build
ARG NEXT_PUBLIC_API_URL=http://localhost:3001
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
COPY . .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --offline
RUN pnpm -r build
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm --filter @subtracker/api deploy --prod /out/api && \
    pnpm --filter @subtracker/reminders deploy --prod /out/reminders && \
    pnpm --filter @subtracker/db deploy /out/db

# ---------- runtime images ----------
FROM ${NODE_IMAGE} AS api
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out/api ./
USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]

FROM ${NODE_IMAGE} AS reminders
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out/reminders ./
USER node
CMD ["node", "dist/local.js"]

# Applies migrations, then optionally seeds demo data. Runs to completion before the api starts.
FROM ${NODE_IMAGE} AS migrate
RUN apk add --no-cache openssl
WORKDIR /app
COPY --from=build --chown=node:node /out/db ./
USER node
ENV PATH=/app/node_modules/.bin:$PATH
CMD ["sh", "-c", "prisma migrate deploy && if [ \"$SEED_DEMO_DATA\" = true ]; then node dist/seed.js; fi"]

FROM nginxinc/nginx-unprivileged:alpine AS web
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/out /usr/share/nginx/html
EXPOSE 8080

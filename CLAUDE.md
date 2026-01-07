# Agent Instructions

## Commands

```bash
# Development (runs both web and worker concurrently via Turbo)
pnpm dev

# Build all packages
pnpm build

# Type checking
pnpm typecheck

# Linting
pnpm lint          # Check
pnpm lint:fix      # Auto-fix

# Tests
pnpm test          # All tests
pnpm --filter @tanstack-router-hono-cloudflare/web test  # Web tests only

# Deploy worker to Cloudflare
pnpm --filter @tanstack-router-hono-cloudflare/worker deploy

# Generate Cloudflare binding types
pnpm --filter @tanstack-router-hono-cloudflare/worker cf-typegen
```

## Architecture

This is a pnpm monorepo with Turborepo orchestration, structured as:

```
apps/
  web/       # React SPA (Vite, TanStack Router/Query, Tailwind) - port 3000
  worker/    # Cloudflare Worker (Hono API + static asset hosting) - port 8787
packages/
  api-types/ # Shared types bridge for Hono RPC client
```

### Key Integration Patterns

**Typed API Client**: The web app uses Hono's RPC client for type-safe API calls:

- Worker exports `AppType` via package exports (`@.../worker/types`)
- `packages/api-types` depends on worker and re-exports the type
- `apps/web/src/lib/api/client.ts` creates typed Hono client: `hc<AppType>("/")`

**API Routes**: Defined in `apps/worker/src/app.ts` with `.basePath("/api")`.

**Development Proxy**: Vite proxies `/api` requests to `http://localhost:8787` (Wrangler dev server).

**Production Deployment**: Worker serves both API and SPA. Static assets built from `apps/web/dist` via Wrangler's `assets.directory` config. SPA fallback returns `/index.html` for 404s on asset fetches.

## Code Style

- Biome for linting/formatting (double quotes, spaces, semicolons)
- Path alias: `@/` maps to `apps/web/src/`
- Zod v4 for validation (`import * as z from "zod/v4"`)

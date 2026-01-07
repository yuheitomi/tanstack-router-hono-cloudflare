# Monorepo setup (repro checklist)

This doc captures the essential steps/config to recreate this monorepo later.

## Repo shape

```
apps/
  web/       # Vite + React + TanStack Router + TanStack Query (port 3000)
  worker/    # Cloudflare Worker + Hono API + static asset hosting (Wrangler dev port 8787)
packages/
  api-types/ # Bridge package exporting the Hono `AppType` for typed Hono RPC client usage
```

## 0) Prereqs

- Node + pnpm
- Cloudflare Wrangler (installed in `apps/worker` via devDependency)

## 1) Create the monorepo skeleton (Turbo + pnpm workspace)

- Initialize an empty Turborepo with minimal config.
- Add workspace globs:
  - `pnpm-workspace.yaml`:
    - `apps/*`
    - `packages/*`
- Add root scripts that delegate to Turbo:
  - `dev`: `turbo dev`
  - `build`: `turbo build`
  - `typecheck`: `turbo typecheck`
  - `deploy`: `turbo deploy`
- Add `turbo.json` tasks:
  - `dev`: persistent + no cache
  - `build`: depends on `^build`, outputs `dist/**`
  - `typecheck`: depends on `^typecheck`
  - `deploy`: depends on `build`
- Optional (but used here): repo-wide `tsconfig.base.json` and `biome.jsonc`.

## 2) Create the backend app (Cloudflare Worker + Hono)

From repo root:

```bash
pnpm create cloudflare@latest apps/worker
```

Then wire the worker as:

- **API app**: `apps/worker/src/app.ts`
  - Create a Hono app with `.basePath("/api")`
  - Define routes (e.g. `/health`, `/message`, `/echo`)
  - Export `export type AppType = typeof app;`
  - `export default app;`
- **Worker entry**: `apps/worker/src/index.ts`
  - Mount the API app: `app.route("/", apiApp)`
  - Serve static assets from `c.env.ASSETS`
  - SPA fallback: if asset fetch returns 404, serve `/index.html`
- **Wrangler config**: `apps/worker/wrangler.jsonc`
  - `main`: `src/index.ts`
  - `assets.binding`: `ASSETS`
  - `assets.directory`: `../web/dist` (so the worker serves the built web app)

## 3) Create the frontend app (Vite + TanStack Router + TanStack Query)

From repo root:

```bash
pnpm create vite@latest apps/web
```

Select a React + TypeScript setup and enable TanStack Query (as you did).

Key wiring:

- **Dev server port**: `apps/web/package.json` uses `vite --port 3000`
- **Proxy API during local dev**: `apps/web/vite.config.ts`
  - Proxy `/api` → `http://localhost:8787` (Wrangler’s default dev port)

## 4) Create the shared `api-types` bridge package

Create `packages/api-types` and make it a types-only export:

- `packages/api-types/package.json`
  - `type: "module"`
  - `exports["."].types = "./src/index.ts"`

Implement `packages/api-types/src/index.ts`:

- Declare `CloudflareBindings` globally (so the worker’s Hono typing compiles cleanly across packages)
- Re-export `AppType` from the worker:
  - `export type { AppType } from "../../../apps/worker/src/app";`

Add the workspace dependency in `apps/web/package.json`:

- `@tanstack-router-hono-cloudflare/api-types: "workspace:*"`

## 5) Wire typed Hono RPC client usage in the web app

- Create an RPC client in `apps/web/src/lib/api/client.ts`:
  - `import type { AppType } from "@.../api-types"`
  - `import { hc } from "hono/client"`
  - `export const client = hc<AppType>("/")`
- Use it from React Query hooks (example: `apps/web/src/lib/api/queries.ts`):
  - `client.api.health.$get()...`
  - `client.api.message.$get()...`
  - `client.api.echo.$post({ json: ... })...`

## 6) Dev / build / deploy workflow

From repo root:

- Dev (runs web + worker via Turbo):

```bash
pnpm dev
```

- Build (ensures `apps/web/dist` exists for Wrangler assets):

```bash
pnpm build
```

- Deploy worker (serves API + built web assets):

```bash
pnpm --filter @tanstack-router-hono-cloudflare/worker deploy
```

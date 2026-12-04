# Master Family App

Monorepo for the family app: a Next.js frontend (installable as a PWA on phones) and an Express API.

## Layout

```
apps/
  web/        Next.js (App Router) frontend + PWA manifest
  api/        Express API: core/ + modules/<id>/ (router -> service -> repository)
  storybook/  Storybook: every component and state in one place
packages/
  ui/         design system: tokens, theme, shadcn/ui base components, states
  shared/     zod schemas + TS types shared by web and api (the API contract)
  config/     shared tsconfig presets and the color lint rule
infra/        local infrastructure (docker-compose Postgres), deploy configs
.github/      CI
```

Rules:

- Infrastructure lives in `infra/`, `packages/config` and `.github/`. Features live in `apps/*` and `packages/shared`.
- Apps depend on packages, never the other way round.
- Features are modules: one folder per module in `apps/web/src/modules`, `apps/api/src/modules` and `packages/shared/src`, with the same id everywhere. Shared foundations (home, family, auth) live in `core/`. Module rules are in `AGENTS.md`.
- API routers stay thin. Logic lives in each module's service and data access in its repository, so the API can move to NestJS later and the mock data can be swapped for Drizzle.

## Getting started

Requires Node 26+ and pnpm 10 (`npm i -g pnpm`).

```sh
pnpm install
cp .env.example .env.local
pnpm dev          # web on http://localhost:4000, api on http://localhost:4001
```

Other commands: `pnpm storybook`, `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format`.
Run a single app: `pnpm --filter api dev` or `pnpm --filter web dev`.

## Design system

Three layers, see the [Family App Design System](https://claude.ai/artifact/AtwDRxCHmA9gqFVSPqZ1Nq) for the visual reference:

1. **Tokens**: `packages/ui/tokens.json` is the source of truth (a copy of the design system's tokens). `pnpm --filter @repo/ui build:theme` generates `src/styles/theme.css` (CSS variables per color scheme, shadcn variable mapping, Tailwind theme, `type-*` text styles) and `src/lib/schemes.ts`. Never edit those two by hand.
2. **Base components**: shadcn/ui in `packages/ui/src/components`, restyled to the tokens. Add more with `pnpm dlx shadcn@latest add <name>` run inside `packages/ui`, then replace the `cn` import with `@repo/ui/lib/utils` if the CLI gets it wrong.
3. **App components**: composed in `apps/web/src/components` (dashboard cards, full-page menu, scheme picker).

Every component has a story next to it (`*.stories.tsx`). Run `pnpm storybook` and open http://localhost:6006; the toolbar switches the color scheme.

The app is dark only. Each person picks a color scheme (Tide, Ember, Chalk, Plum, Fjord, Graphite, Steel, Olive) and a spacing (Auto, Roomy, Compact); they are stored in the `scheme` and `density` cookies on that device and applied by an inline script before first paint.

## Signing in

There's no sign-up: an admin adds everyone in Settings and picks their password. To create the first admin
(set `JWT_SECRET` in `.env.local` first, see `.env.example`):

```sh
pnpm --filter api db:migrate
pnpm --filter api user:create --name David --email you@example.com --role admin   # asks for the password
```

Deployments need the same `JWT_SECRET` in both Vercel projects (web and api).

## API

Everything under `/api` needs `Authorization: Bearer <token>`, except signing in and the cron job routes
(those check `CRON_SECRET`).

- `POST /api/auth/login` with `{ "email", "password" }` → `{ token, user }`
- `GET /api/users`, `POST /api/users`, `PUT /api/users/:id/password`, `DELETE /api/users/:id` (admins only)
- `GET /api/family/members`, `POST /api/family/members` (mock data for now)
- `GET /api/fuel/prices/latest`, `GET /api/fuel/prices`
- `GET /api/health/dishes`, `POST /api/health/dishes`, `PUT /api/health/dishes/:id`, `DELETE /api/health/dishes/:id`
- `GET /api/health/meals?from=YYYY-MM-DD&days=7`, `PUT /api/health/meals/:day/:slot` with `{ "dishId" }`
  (`null` clears it), `POST /api/health/meals/fill` with `{ "from", "days" }`
- `GET /api/health/me`, `PUT /api/health/me/profile`, `PUT` and `DELETE /api/health/me/weights/:day` (only ever the
  signed-in person's own numbers)

## Roadmap

1. ~~Database: Drizzle on Neon.~~
2. ~~Authentication.~~
3. Move the API from Express to NestJS.
4. PWA offline support and push notifications.

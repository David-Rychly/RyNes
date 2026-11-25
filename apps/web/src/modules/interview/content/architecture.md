## How would you structure a large React app with 50+ screens?

> How would you structure a large React application with 50+ screens?

**Group by feature, not by file type.** Each feature (or module) owns its pages, components, hooks, API calls and tests, and exposes a small public surface. Shared, generic pieces live in a design-system package and a `lib` folder. Enforce the boundaries with lint rules, so features don't reach into each other.

```text
src/
  app/                    routes only: thin files that render a feature's page
  modules/
    tasks/                page, components/, api.ts, actions.ts, lib/, tests
    fuel/
    billing/
  components/             shared app components (shell, states)
  lib/                    shared utilities (api client, formatting)
packages/
  ui/                     design system: tokens + base components + Storybook
  shared/                 API contract (zod schemas) shared with the backend
```

That's how this app is built: every module has the same shape, registries list them, and ESLint (`no-restricted-imports`) stops one module importing another.

Also decide early on: one data-fetching approach (server components or a query library), one state approach, routing with code splitting per route, a typed API contract, and conventions (file size, naming, stories, tests) written down for the team.

### In plain words

Group by feature, not by file type. Each feature folder has its own page, components, API calls and tests, shared things live in a design system and a lib folder, and lint rules stop features importing from each other. Exactly how this app is set up.

### Go deeper

Optimise for change and onboarding: a new developer should find everything about "tasks" in one folder. Monorepo tooling (Turborepo, Nx) gives cached builds and dependency graphs. Split into micro-frontends only when *teams* need independent deploys, not just because the app is big.

## What is component-driven architecture?

> Explain the concept of component-driven architecture.

Building UIs **bottom-up from isolated, reusable components**: small base components (button, input, card) compose into app components (a task row), then into screens. Each component is built and tested on its own, in every state, often in **Storybook**, with data passed in as props.

Benefits: consistency (one `Button`, not twenty), parallel work, easy testing of edge states (loading, empty, error) that are hard to reach in the real app, and a living catalogue for designers and developers.

### In plain words

Build small reusable pieces first, compose them into bigger ones, then into screens. Each piece is built and checked on its own in Storybook, with every state: loading, empty, error.

### Go deeper

Separate presentational components (props in, UI out) from data-fetching containers, so stories can show every state. Atomic design (atoms → molecules → organisms → templates → pages) is one vocabulary for this. Tie components to design tokens so a theme change is one edit.

## What is Module Federation (micro-frontends)?

> Explain the Module Federation pattern.

Module Federation (webpack 5, also in Rspack and Vite plugins) lets separately built and **deployed** apps load each other's code **at runtime**: a *host* app loads modules exposed by *remotes*, and they can share dependencies like React so it's loaded once. It's a common way to build **micro-frontends**: each team owns and deploys its part of the UI independently.

```js
// remote: checkout app
new ModuleFederationPlugin({
  name: "checkout",
  filename: "remoteEntry.js",
  exposes: { "./Cart": "./src/Cart" },
  shared: { react: { singleton: true }, "react-dom": { singleton: true } },
});

// host
const Cart = lazy(() => import("checkout/Cart"));
```

### In plain words

Separately deployed apps loading each other's code at runtime, so team A can ship the checkout without redeploying team B's app. Great for big orgs, but it's a lot of moving parts for a small team.

### Go deeper

Trade-offs: independent deploys and team autonomy, against runtime failures (a remote down or with an incompatible version), duplicate dependencies, inconsistent UX, and harder local development and testing. Use it when organisational scale demands it; a well-structured monorepo is usually simpler.

## How would you design a real-time collaborative editor like Google Docs?

> "Design a real-time collaborative document editor like Google Docs for web."
> "Forget the UI framework. How are you handling concurrent edits, conflict resolution, and network drops?"
> Conflict-Free Replicated Data Types (CRDTs).

The hard part isn't the UI, it's **concurrency**:

- **Model edits as operations**, not whole-document saves: "insert 'a' at position 5". Each client applies its own edits **immediately** (optimistic), then sends them.
- **Resolve conflicts** with one of two families:
  - **OT (Operational Transformation)**: a central server orders operations and *transforms* concurrent ones against each other (Google Docs). Needs a server as the authority.
  - **CRDTs**: data structures where every character has a unique id and position, so replicas that apply the same operations in **any order** reach the same state (Yjs, Automerge). Works peer-to-peer and offline.
- **Transport**: WebSockets for low-latency sync, plus *awareness* data (cursors, who's online) sent separately and not stored.
- **Network drops**: queue local operations (in IndexedDB), reconnect with backoff, and on reconnect exchange state vectors so each side sends only what the other is missing. The CRDT merges them.
- **Persistence**: append operations to a log and save snapshots periodically; load the snapshot plus newer ops.
- **Scale**: one "room" per document, routed to the same server (or a pub/sub backplane), with permissions checked per operation.

### In plain words

The tricky part is concurrent edits, not the UI. Send small operations instead of whole documents, apply your own edits instantly, and merge everyone's with a CRDT (like Yjs) so all clients converge. Queue edits while offline and sync them on reconnect.

### Go deeper

CRDT costs: metadata per character (tombstones for deleted text) grows the document, which needs garbage collection. Intent preservation is still hard (two people formatting the same word). Rich-text editors (ProseMirror, Tiptap, Lexical) have Yjs bindings, so in practice you pick an editor and a CRDT library rather than writing one. Mention undo per user, and presence throttling.

## How would you scale an application, and how do you decide when?

> How would you scale your application?
> How would you decide when to scale an application?

**Decide with data**: monitor CPU, memory, response times (p95/p99), error rates, queue lengths and database load, and set alerts on SLOs. Scale when a resource nears its limit or latency rises with traffic, and load-test before big launches.

**Then scale the bottleneck**, not everything:

- **Frontend**: static assets and cached pages on a CDN, so most traffic never hits your servers.
- **Application**: make servers stateless, then scale **horizontally** behind a load balancer (autoscaling, or serverless functions).
- **Data**: caching (Redis), indexes and query tuning, read replicas, connection pooling, and sharding as a last resort.
- **Async work**: move slow jobs (emails, reports, image processing) to queues and workers.

### In plain words

Watch latency, error rates, CPU and database load, and scale when they creep toward the limit. Then scale the bottleneck: CDN and caching first, then more stateless servers behind a load balancer, then database tuning.

### Go deeper

Vertical scaling (a bigger machine) is the simplest first step and often enough. Horizontal scaling needs shared state elsewhere (sessions in a store, files in object storage). Know the trade-offs: caches bring invalidation problems, and replicas bring replication lag (read-your-own-writes).

## How do you decide what to cache?

> How would you decide on caching?

Cache data that's **read often, changes rarely, and is expensive to produce**, and where a bit of staleness is acceptable. Then choose *where* (browser, CDN, server memory, Redis) and *for how long* (a TTL, or invalidation on change).

- Product categories, settings, public pages: cache long, invalidate when edited.
- Prices or stock: short TTL, or `stale-while-revalidate`.
- Bank balances, permissions, anything per user and critical: don't cache, or cache per user very briefly.

```http
Cache-Control: public, max-age=60, stale-while-revalidate=300   # CDN-friendly listing
Cache-Control: private, no-store                                # personal account data
```

### In plain words

Cache what's read often, changes rarely and is expensive to produce. Short TTL or no cache for things that must be fresh, like balances or permissions.

### Go deeper

"There are only two hard things: cache invalidation and naming things." Prefer event-based invalidation (tags, `revalidateTag`) over guessing TTLs. Watch for a cache stampede when a hot key expires (use locking or early recomputation), and never cache responses that vary by user in a shared cache without `Vary` or a per-user key.

## Which API validations would you implement?

> What API validations would you implement?

Validate at **every layer**, each for its own reason:

- **Frontend**: required fields, formats and lengths, for fast feedback. It's only user experience: it can be bypassed.
- **Backend** (the real gate): parse and validate every request against a schema (types, ranges, enums), check **authentication and authorisation** on each call, enforce business rules (stock available, dates in order), and limit sizes and rates.
- **Database**: constraints as the last line: `NOT NULL`, `UNIQUE`, foreign keys, checks.

Share one schema between client and server (zod in a shared package) so the rules don't drift, and return clear `400`/`422` errors with per-field messages.

```ts
export const CreateTask = z.object({
  title: z.string().trim().min(1).max(120),
  dueOn: z.iso.date().optional(),
  assigneeId: z.uuid().optional(),
});
```

### In plain words

Validate everywhere, for different reasons: the frontend for nice UX, the backend because anyone can call your API directly, and the database constraints as the last line. Share one schema between client and server.
## How do you choose a database?

> How would you choose a database?

Start from the data and the access patterns:

- **Relational (PostgreSQL, MySQL)**: structured data with relationships, strong consistency and transactions (money, orders, accounts). Flexible queries and joins. The sensible default for most apps.
- **Document (MongoDB, Firestore)**: flexible, nested data read as a whole, schema that changes often, easy horizontal scaling.
- **Key-value (Redis)**: caching, sessions, rate limits, queues: very fast, simple lookups.
- **Search (Elasticsearch, Typesense)**: full-text search and filtering.
- **Others**: time-series (metrics), graph (relationships like social networks), vector (AI similarity search).

Also weigh the team's experience, hosting and cost, and scaling needs. Many systems use several: Postgres as the source of truth, plus Redis and a search index.

### In plain words

Postgres is the sane default: relations, transactions, and even JSON and full-text search. Reach for others when you have a specific need: Redis for cache and queues, a search engine for search, a document store for very flexible data.

### Go deeper

Postgres covers a lot alone: `jsonb` for flexible fields, full-text search, `pgvector`. This app uses Postgres on Neon through Drizzle. ACID versus eventual consistency (the CAP trade-offs) matters most once data is distributed.

## What happens if the server fails?

> What would you do if the server fails?

Design so **one failure isn't an outage**:

- Run **several instances** behind a load balancer with **health checks**, so traffic moves away from a failed one automatically. Spread them over availability zones.
- Keep servers **stateless**, so any instance can serve any request.
- Make the database highly available (replicas with automatic failover) and **back it up**, with restores tested.
- Use **timeouts, retries with backoff, and circuit breakers** between services, so one slow dependency doesn't take everything down.
- **Monitor and alert**, keep runbooks, and roll back deploys quickly.
- On the frontend, degrade gracefully: cached data, clear error states with retry, offline support.

### In plain words

Plan for it: several instances behind a load balancer with health checks, stateless servers, a replicated database with tested backups, and timeouts and retries between services. On the frontend, show an error with a retry rather than a white screen.

### Go deeper

Define targets: RTO (how fast you recover) and RPO (how much data you can lose), which drive backup frequency and the failover design. Practise failures (game days, chaos testing), and write blameless postmortems.

## How would you migrate a legacy frontend to a modern framework?

> You need to migrate a legacy frontend codebase to a modern framework—what's your plan?

**Incrementally, never as a big-bang rewrite.**

1. **Understand and protect**: map the features, add e2e tests for critical flows as a safety net, and set up monitoring to catch regressions.
2. **Pick the strategy**: the *strangler fig* pattern. New pages are built in the new stack, and old ones are replaced one at a time behind the same domain (a reverse proxy routes per path), or new components are mounted inside the old app.
3. **Build the foundation first**: design tokens and shared components, the API client, auth, and a build pipeline both apps share.
4. **Migrate by value and risk**: start with a low-risk, high-traffic page to prove the approach, then go feature by feature, shipping continuously behind feature flags.
5. **Delete the old code** as you go, and measure (performance, error rates, team velocity).

### In plain words

Never a big-bang rewrite. Strangler pattern: route new or rewritten pages to the new app one at a time, behind the same domain, with e2e tests as the safety net, and delete old code as you go.

### Go deeper

Agree with the business on what's frozen and what keeps shipping during the migration. Avoid two sources of truth for the same state across old and new code. Codemods can automate repetitive changes. Plan how long both stacks can live side by side, and budget for that.

## Upgrading a library broke a component. How do you manage dependencies?

> A component breaks when upgrading a library version—how do you manage dependencies?

**Now**: read the changelog and migration guide for breaking changes, reproduce it, and either fix the usage or pin back to the working version while you fix it properly. `git bisect` or upgrading one package at a time shows which one broke it.

**Going forward**:

- Commit the **lockfile** and pin exact versions, so installs are reproducible.
- Update in **small, frequent steps** with Renovate or Dependabot, so each change is easy to review. Group related packages.
- Have **tests and visual checks** (Storybook, Chromatic) that catch breakage in CI before merging.
- **Wrap** third-party components in your own, so an API change touches one file.
- Watch peer dependencies and duplicates (`pnpm why`), and use `overrides` for transitive fixes.

### In plain words

Read the changelog, fix or pin back. To avoid surprises: a committed lockfile, exact versions, small frequent updates through Renovate, and tests or visual checks in CI.

### Go deeper

Semver is a promise, not a guarantee: minor versions break things too. For security updates, run `pnpm audit` or `npm audit` in CI. Keep dependencies few: every one is code you maintain.

## How would you implement A/B testing without affecting current users?

> How would you implement A/B testing without affecting current users?

1. **Assign users to variants deterministically**: hash a stable id (user id, or an anonymous id cookie) into a bucket, so the same user always sees the same variant. Start with a small percentage.
2. **Decide on the server or at the edge** (middleware), so there's no flicker of the old version before the new one swaps in, and no layout shift.
3. Ship both variants **behind a feature flag** (LaunchDarkly, GrowthBook, Statsig, or your own). Existing users can be excluded, or stay on control.
4. **Track** exposure and the success metric for each variant, and decide only after reaching statistical significance.
5. Clean up: remove the losing variant and the flag.

```ts
const bucket = hash(`${experimentId}:${userId}`) % 100;
const variant = bucket < 10 ? "new-checkout" : "control"; // 10% rollout
```

### In plain words

Hash a stable user id into a bucket so each person always sees the same variant, roll it out to a small percentage, decide on the server so nothing flickers, and measure.

### Go deeper

Watch out for caching (a CDN must vary by variant or bypass caching), SEO (search bots should see consistent content), and running several experiments that interfere with each other. Measure guardrail metrics (errors, performance), not just conversion.

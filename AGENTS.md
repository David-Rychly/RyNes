# Family App

pnpm + Turborepo monorepo: `apps/web` (Next.js PWA), `apps/api` (Express), `packages/ui` (design system), `packages/shared` (zod API contract). Layout and commands: `Readme.md`.

## Next.js

This is Next.js 16 with Cache Components, and its APIs differ from older versions. Before writing Next.js code, read the matching guide in `apps/web/node_modules/next/dist/docs/`. Known constraints here:

- Route segment config such as `dynamicParams` breaks the build. Leave it out.
- Keep the root layout static: per-device values (color scheme, spacing, today's date) are applied by inline scripts before first paint (see `components/shell/today-date.tsx`, `SCHEME_SCRIPT`), not read with `cookies()`.
- Route files in `app/` are thin re-exports of a module's `page.tsx` / `loading.tsx` (see Modules). Route segment config, when needed, is written in the route file itself, since Next.js reads it there at build time.

## Modules

The app is a set of feature **modules** (`fuel`, …) built on a **core** (home, family and members, auth). Everything one module needs lives in that module's folder, in each app:

- `apps/web/src/modules/<id>/`: `module.ts` (name, href, icon, menu summary; browser-safe), `page.tsx` + `loading.tsx`, `dashboard-card.tsx` (async server component that fetches its own data), `api.ts` (server-only reads), `actions.ts` (server actions for writes), `lib.ts`, `components/` with their stories, fixtures and tests.
- `apps/api/src/modules/<id>/`: `router.ts` (mounted at `/api/<id>`), `service.ts`, `repository.ts` + its implementations, `jobs.ts` (scheduled work as GET routes for Vercel Cron, guarded by `CRON_SECRET`, scheduled in `apps/api/vercel.json`).
- `packages/shared/src/<id>.ts`: the module's request and response schemas, imported as `@repo/shared/<id>`.

Rules:

- One id everywhere: folder, URL, `/api/<id>`, `@repo/shared/<id>`, database table prefix `<id>_`.
- Modules are isolated: a module imports its own files, core, `src/components`, `src/lib`, `@repo/ui` and `@repo/shared`. Modules reach each other only through the API. ESLint (`no-restricted-imports` in `apps/web/eslint.config.mjs`) enforces this. Code a second module needs moves to `src/components` or `src/lib`.
- Inside a module, import its own files with relative paths.
- The rest of the app sees a module through its registries: `apps/web/src/modules/registry.ts` (menu, browser-safe), `apps/web/src/modules/dashboard.ts` (dashboard cards, server-only), `apps/api/src/modules/registry.ts` (routers). Adding a module means one entry in each registry it uses, plus `app/(app)/<id>/page.tsx` and `loading.tsx` re-exporting the module's files.
- Contracts are camelCase; the database is snake_case. Drizzle maps the two (`casing: "snake_case"`). An adapter for an old snake_case API stays inside the module's `api.ts`.
- Each module owns its tables. A module's tables may reference core tables (`member_id`), never another module's tables.

## Small files

Files should be small enough to review one at a time. About 100 lines is a soft maximum, not a target, and smaller is better. When a file grows, split it instead of letting it get longer. Stories, tests and fixtures don't count.

- A component made of several parts becomes a folder named after it. Each part with its own job (a row, a header, a skeleton) gets its own kebab-case file, and `index.ts` re-exports only what other code imports, so callers keep importing `./task-list`:
  ```
  components/task-list/
    index.ts                 export { TaskList } from "./task-list"; export { TaskListSkeleton } from "./task-list-skeleton";
    task-list.tsx            TaskList: filters, empty state, the list
    task-row.tsx             TaskRow, with its small Meta helper
    task-list-header.tsx
    task-list-skeleton.tsx
    task-list.stories.tsx    one story file, for the main component (and its skeleton)
    constants.ts             filter options
    empty-copy.ts            what the empty list says
  ```
  The same goes for a module's `lib.ts`: when it grows, it becomes `lib/` with one file per topic and an `index.ts` that re-exports them (see `modules/tasks/lib/`).
- Small helper components (a few lines, used by one component) stay in the file that uses them.
- Split by what the code does or shows (header, list, row, footer), never at an arbitrary line. Constants and copy tables go to `constants.ts`, pure functions to `lib.ts`, and state or effects that get large go to a `use-*.ts` hook.
- Only the folder's main component needs a story. Its stories cover the states of its parts (a row that is done, overdue, unassigned), so parts like `TaskRow` don't get their own.
- The same applies to the API: when a router, service or repository grows past about 100 lines, split it by use case into a folder behind an `index.ts` (`service/create.ts`, `service/stats.ts`).
- ESLint's `max-lines` (`apps/web/eslint.config.mjs`) fails above 100 lines, not counting blank lines and comments. Split the file rather than raising the limit.

## Design system

The visual source is the [Family App Design System](https://claude.ai/artifact/AtwDRxCHmA9gqFVSPqZ1Nq) (tokens, guidelines, component previews); screens are on the [Family App Screens](https://claude.ai/artifact/2cD9dKXCMMDcSfBpKwXR31) canvas. Read its README before designing a new screen or component.

Three layers, each with one home:

1. **Tokens**: `packages/ui/tokens.json`. To change a color, size or font, edit it, run `pnpm --filter @repo/ui build:theme`, and make the same change in the design system artifact so both stay in sync. `theme.css` and `schemes.ts` are generated.
2. **Base components**: shadcn/ui in `packages/ui/src/components`, style `base-mira`: built on Base UI (`@base-ui/react`), never Radix. Add one with `pnpm --filter @repo/ui ui:add <name>`. It runs the shadcn CLI from `apps/web` (the CLI needs a framework app; `apps/web/components.json` sends `ui` files to `packages/ui`) and then fixes the `cn` import, which the CLI points at an unrelated npm package called `cn`. Base UI composes with a `render` prop (`<DialogTrigger render={<Button variant="outline" />}>`), not `asChild`. A link that looks like a button is the link itself with `buttonVariants` (`<Link href="/" className={buttonVariants({ variant: "outline" })}>`), never `<Button nativeButton={false} render={<Link />}>`, which gives the link `role="button"`. The variants these components use (`data-open:`, `data-checked:`, …) come from `@repo/ui/shadcn.css`, vendored from the shadcn package.
3. **App components**: compose base components. Shared ones (shell, states, `StatCard`) live in `apps/web/src/components`; a module's own live in `modules/<id>/components`.

Styling rules:

- Color with token classes only: `bg-background`, `bg-card`, `bg-surface-side`, `bg-secondary`, `bg-surface-3`, `text-foreground`, `text-muted-foreground`, `text-subtle`, `border`, `border-input`, `bg-primary` + `text-primary-foreground` (the user's scheme color as a fill: buttons, selected controls), `text-primary-strong` / `stroke-primary-strong` / `border-primary-strong` (the scheme color as text, icons and strokes; `text-primary` is too dark to read on the dark surfaces), `bg-primary-soft` + `text-primary-strong` (tinted chips and selected states), `text-success` / `text-warning` / `text-destructive`.
- Set text with `type-*` utilities (`type-menu-item`, `type-h1`–`type-h3`, `type-small`, `type-label`, `type-stat`, `type-num`). Times, counts and amounts use `type-num` or `type-stat`.
- Radii derive from `--radius` (shadcn's "small", 0.45rem): `rounded-sm` chips, `rounded-md` buttons and inputs, `rounded-lg` cards, `rounded-xl` dialogs, `rounded-full` avatars. Spacing follows Tailwind's 4px scale.
- The look is shadcn preset `b1tM29woa` (style mira, base neutral, theme cyan, Inter, radius small). The app is dark only; the color scheme (Cyan, Orange, Yellow, Violet, Blue, Rose, Neutral, Lime, each a shadcn theme color on the neutral base) is `data-theme` on `<html>`. Schemes change colors only; type, shape and spacing are shared. An element that previews another scheme sets its own `data-theme` and reads `--fa-*` variables (see `scheme-picker.tsx`).
- Spacing follows the person's density (`data-density` on `<html>`: Auto is compact on phones and roomy from 768px, or fixed to Roomy or Compact in Settings). Card padding, list rows and gaps between cards use the density utilities `p-card`, `py-row` and `gap-stack`, not fixed values.
- Cards: one main card per screen (`<Card>`, the main thing people act on there), everything else is a side card (`<Card variant="side">`, a lighter fill with a hairline). Card titles are `type-h3`; there are no uppercase labels.
- One font, Inter, for headings, text and numbers.
- One accent element per card. Status colors always come with an icon or a word.
- Icons: lucide-react, `strokeWidth={1.75}`. Each module's icon is defined once, in its `module.ts`.
- Controls are mira's compact sizes, one step up: buttons, toggles, inputs and selects are 32px by default (mira's `lg`, set in each base component), `size="sm"` 24px. App buttons use the default size, so every button is 32px; `sm` is left for link-style buttons and the task pills; don't restyle a base component's size at a call site. The one exception is the workout wheel input, which stays 44px because it is dragged mid-set.
- A choice between a few options is a `ToggleGroup` (one picked: `value={[v]}`, `onValueChange={(next) => next[0] && set(next[0])}`), never a row of hand-made `aria-pressed` buttons: it brings arrow-key movement. Segmented bars are `variant="outline" spacing={0}` with unpicked items dimmed (`text-muted-foreground aria-pressed:text-foreground`); chips mark the picked one with `aria-pressed:bg-primary-soft aria-pressed:text-primary-strong`. A single on/off button is a `Toggle`.
- A `Select` gets `items` (a `{ value, label }[]` or a value-to-label record); without it the trigger shows the raw value.
- Copy is sentence case, short and plain, written like a note to a family member.
- Every view that loads data handles each state it can reach:
  - **Loading**: `Loading` + `Skeleton*` in the shape of the content, and a `loading.tsx` per route.
  - **Success**: the content itself.
  - **Empty**: `EmptyState`, `start` (nothing yet, one action) or `done` (all caught up). A filter or search with no results says so and offers to clear the filter.
  - **Error**: `ErrorState` sized to what failed. Dashboard cards and other independent parts of a screen each go in a `CardSlot`, so each one loads and fails on its own.
  - **Not found**: a detail view whose item is gone calls `notFound()` or says so plainly, with no retry.
  - **No permission**: decide what a `guest` sees: hidden actions, read-only, or a short no-access message.
  - **Refreshing**: while data refreshes (after an action, `router.refresh()`), the current content stays visible; never fall back to the skeleton.
- Every write (form, button, server action) handles pending (control disabled, spinner), success (the result is visible), and failure (inline error, input kept, field errors next to their fields).

## Forms

Every form uses react-hook-form with a zod schema (`zodResolver`). See `components/auth/login-form.tsx` (simple) and `modules/fitness/components/template-editor/` (field arrays) as examples.

- The schema is the module's contract in `@repo/shared/<id>`, with a short plain message on every rule. When inputs are typed as text (numbers, links), a draft schema in the module's `lib/` turns them into the contract (`ExerciseDraftSchema`, `TemplateDraftSchema`). Put field checks in its first stage: zod skips `.transform`/`.pipe` once the first stage has issues, so later checks would hide.
- The server action takes typed values (not `FormData`) and validates them again with `safeParse`.
- Pending comes from `useTransition`, which stays pending through a redirect. A failed action goes to `form.setError("root", { message })`, shown above the buttons; field errors go in `Field`'s `error` prop, with `aria-invalid` and `aria-describedby={`${id}-error`}` on the control.
- Controls without a native input (Select, ToggleGroup, Switch, Combobox, file) use `Controller` / `useController`; lists use `useFieldArray`; a form split across files uses `FormProvider` + `useFormContext`.
- Read values with `useWatch`; `watch()` fails the React Compiler lint.
- Stories cover the invalid, pending and failed states with `play` functions.

## Storybook

Storybook (`apps/storybook`, `pnpm storybook` → http://localhost:6006) is the catalogue of every component and state. A component is finished only when it has a story:

- Put `<name>.stories.tsx` next to the component, in `packages/ui` or `apps/web`. Titles: `Base/…` for shadcn components, `States/…` for loading, empty and error, `App/…` for shared app components, `<Module name>/…` (e.g. `Fuel/…`) for a module's components.
- Cover each variant and each state the component can show (loading, empty, error, disabled, invalid), with realistic family copy, not lorem ipsum.
- Pass data in as props so stories can show every state; a component that fetches its own data gets a story per state through its presentational part.
- Changing a component means updating its story in the same change. `pnpm --filter storybook build` must pass, and the a11y panel must stay clean.

## Data

- Auth: accounts are the core `users` table (roles `admin`, `member`, `guest`); admins add people and set their passwords in Settings, and there's no sign-up. Signing in returns an HS256 JWT (`@repo/shared/auth-token`, Web Crypto, no library), signed with `JWT_SECRET`, which both apps share. The web keeps it in the `httpOnly` `session` cookie, `src/proxy.ts` sends anyone without a valid one to `/login`, and server code calls the API through `apiFetch` (`src/lib/api.ts`), which sends the token. The API's `authenticate` guards all of `/api` except `/api/auth` and job routes, and looks the user up on every request, so a removed account is locked out at once. Read the user with `getCurrentUser()` (`core/auth/session.ts`) inside a `<Suspense>` boundary, never at the top of a layout. Every server action checks the session itself (`getCurrentUser` / `requireAdmin`), and an admin-only API route uses `requireRole("admin")`. The first admin comes from `pnpm --filter api user:create --name … --email … --role admin`.
- The API's database is Postgres on Neon through Drizzle and `postgres` (`apps/api/src/core/db.ts`, `DATABASE_URL` in the root `.env.local`).
- Schema changes go through migrations: edit a `schema.ts`, run `pnpm --filter api db:generate`, review the SQL in `apps/api/drizzle/`, then `pnpm --filter api db:migrate`.
- The web reads the API on the server only (`API_URL`, default `http://localhost:4001`); `pnpm dev` starts both.
- Deploys: one Vercel project per app (Root Directory `apps/web` / `apps/api`). The API runs as one Vercel Function, `apps/api/api/index.js`, which re-exports the tsup bundle `dist/vercel.js` (workspace packages are TypeScript source, so they must be bundled); `apps/api/vercel.json` routes every path to it, pins the region to `fra1` next to Neon, and holds the crons. The project's preset is `Other`, which needs a static output folder, so `apps/api/public/` holds a `robots.txt`. Environment variables read only at runtime go in `passThroughEnv` in `turbo.json`.
- API: routers stay thin; logic goes in the service, data access in repositories (Drizzle for fuel, mock for core family until it gets tables).
- Copy is English; money and dates use Czech formats (CZK, Europe/Prague).

<!-- ## General

- answer concisely. -->

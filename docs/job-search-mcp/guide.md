# Job search · Drafts from a job link

## What we're building and why

The goal: you give Claude a link to a job posting, and a new **draft** application appears in the job-search list.
Claude fills in every field it can find (company, source, link, a one-line description, the posting itself, contacts)
and writes a few cover letter versions for you to pick from.

Two pieces make that possible:

1. **A `draft` status in the app.** Today every saved application counts as sent: it has an applied date, it's in
   the stats, and after 20 quiet days it shows as "Ignored". A job you're only thinking about must not do that.
2. **The rynes MCP server** (`apps/mcp`), which gives Claude tools to read and write your applications through the
   rynes API. This is the same server the assistant plan builds in step 2, moved to its own app so it doesn't wait
   for the bridge. The bridge will start the same server later.

Claude reads the posting itself (Claude Code's own `WebFetch`), so the server needs no scraper. It only gives Claude
safe, checked access to your data.

**Done when** you type `/job-draft https://www.jobs.cz/rpd/…` in Claude Code, and a draft with the posting and cover
letter versions shows in the app with a "Draft" badge, outside the stats.

As a bonus, the same tools import your Excel list: Claude reads the sheet and creates one application per row.

## How to use this guide

Same as the assistant guides: for each part say **"guide me through part N"** (you write the code, Claude explains
and reviews) or **"do part N"** (Claude writes it and explains). Tick the table when a part is done.

| # | Part | Where | Done |
|---|------|-------|------|
| 0 | MCP in plain words | reading | [x] |
| 1 | `draft` in the contract and the API | `packages/shared`, `apps/api` | [x] |
| 2 | `draft` in the app | `apps/web` | [x] |
| 3 | A long-lived token | `apps/api` | [x] |
| 4 | An MCP server with a `ping` tool | `apps/mcp` | [x] |
| 5 | The API client the tools share | `apps/mcp/src` | [x] |
| 6 | `job_search_list_applications` | `apps/mcp/src/tools` | [x] |
| 7 | `job_search_create_application` | `apps/mcp/src/tools` | [x] |
| 8 | Plug it into Claude Code | `.mcp.json` | [x] |
| 9 | The `/job-draft` skill | `.claude/skills/job-draft` | [x] |
| 10 | Import the Excel list | a chat with Claude | [x] |

Parts 1 and 2 are a normal app feature and work on their own: the app's own form can save a draft before any MCP
exists.

## The big picture

```
you: /job-draft <link>
        │
        ▼
Claude Code ── WebFetch ──► the job posting (jobs.cz, a company site, …)
        │
        │ stdin/stdout (Claude starts it)
        ▼
rynes MCP server (apps/mcp) ── HTTPS + your token ──► rynes API /api/job-search/applications ──► Neon
                                                                                              │
                                                                     the app shows the draft ◄┘
```

### Decisions already made

- **Draft is a status**, next to Sent, Waiting, Offer, Denied and Withdrawn. In the contract it's a flag on the
  application, `isDraft`, because the other statuses come from the timeline and a draft has no timeline yet. The
  name is `isDraft`, not `draft`, because the web module already uses "draft" for the form's unsaved values
  (`lib/draft.ts`, `ApplicationDraftSchema`).
- **Cover letter versions go into the one cover letter field**, each under its own heading ("Version 1 · Short and
  direct"). You delete the ones you don't want in the editor. No schema change for this.
- **The server lives in `apps/mcp`**, its own workspace app, on the MCP TypeScript SDK v2
  (`@modelcontextprotocol/server`). The assistant step 2 guide points here.
- **Transport is stdio**: Claude Code starts the server as a child process. Nothing listens on a port.
- **Tools call the API, never the database.** The API already checks every input against `ApplicationInput`,
  files it under the token's user, and keeps job searches private. The tools get all that for free.
- **Tool names** follow `<module>_<verb>_<thing>`. In Claude Code they appear as `mcp__rynes__job_search_…`.
- **The API the tools call is the live one** (your Vercel API URL), so drafts land in the app on your phone. For
  testing you can point `API_URL` at `http://localhost:4001` with `pnpm dev` running. Deploy the API and the web
  (parts 1 and 2) before pointing it at the live one: an API without `isDraft` in its contract drops the field
  without an error, and every draft would be saved as sent.

---

## Part 0 · MCP in plain words

### What you're building

Nothing yet: understanding.

### How

Read Part 0 of `docs/assistant/step-2-guide.md`. It's the same idea. In four sentences:

1. An **MCP server** is a program that says "I offer these tools", each with a **name**, a **description** (for
   the model) and an **input schema** (the arguments it takes).
2. An **MCP client** (Claude Code) starts the server, asks for its tools and shows them to the model.
3. When the model decides to use a tool, the client sends "call `job_search_create_application` with these
   arguments", and the server sends back the result as text.
4. The model reads the result and carries on.

One difference from the assistant plan: here *you* run Claude Code at your desk, so it finds the server through a
`.mcp.json` file in the repo (part 8) instead of the bridge's `--mcp-config` flag.

### Check

You can explain what happens between typing `/job-draft <link>` and the draft appearing in the app.

---

## Part 1 · `draft` in the contract and the API

### What you're building

An `isDraft` flag on every application, stored in the database and accepted by the API.

### Why

The contract (`packages/shared/src/job-search.ts`) is the one place that says what an application is. The API
validates against it, the form uses it, and the MCP tools will too. Change it first and the compiler shows you
everything else that has to follow.

### How, step by step

1. **The contract.** In `ApplicationInput`, add `isDraft: z.boolean()` next to `appliedOn`. Add `"draft"` to
   `Status`: `z.enum(["draft", "sent", ...Outcome.options])`. Not to `Outcome`: a timeline step can't end in
   "draft", so the database enum `job_search_outcome` stays as it is. Write one doc comment on `Status` saying what
   it means (a job you haven't applied to yet), not who makes it: you can make drafts by hand too.
2. **What `appliedOn` means for a draft.** It stays required: for a draft it's the day you saved it, and "Mark as
   sent" (part 2) moves it to the day you send. After that it never changes; later steps have their own days.
   Moving it matters: silence ("Ignored" after 20 days), stats and sorting all count from `appliedOn`, so a draft
   saved weeks ago would show as Ignored the moment you send it. The day it was saved isn't lost: `createdAt` keeps
   it.
3. **The table.** In `apps/api/src/modules/job-search/schema.ts`, add `isDraft: boolean().notNull().default(false)`
   to `jobSearchApplications`. Every existing row becomes "not a draft", which is right. Without the default,
   Postgres couldn't add a `NOT NULL` column to a table that has rows.
4. **The migration.** `pnpm --filter api db:generate`, read the SQL in `apps/api/drizzle/` (it should be one
   `ALTER TABLE … ADD COLUMN "is_draft" boolean DEFAULT false NOT NULL`), then `pnpm --filter api db:migrate`.
   Adding a column is safe on the live database: the deployed API doesn't read it, and its inserts get the default.
   Migrate first, deploy after.
5. **The repository.** `drizzle-repository/applications.ts`: add the field to `toApplication` (row → application).
   The write side needs nothing: `fields(input)` spreads every field except `events` and `contacts` into the
   insert and update.
6. **A rule in the service.** A draft has no history yet, so `service/applications.ts` gets a `checkDraft(input)`
   next to `checkCv`, called in both `create` and `update` (or you could add steps by editing). It throws
   `JobSearchError(400, DRAFT_WITH_STEPS)`: "A draft can't have steps yet. Remove them, or save it as sent." The
   wording fits both places it can show: a draft being edited and a new form saved as a draft (part 2).
7. **Tests.** In `service/services.test.ts`, the `input()` helper gets `isDraft: false`, and a `describe("drafts")`
   covers: a draft saves and reads back as one; a draft with a step is refused; steps added to a draft by editing
   are refused; marking it as sent with a step works. The in-memory `appRepo().update` has to really update for the
   last one.

### What to learn here

How one contract change flows through a monorepo: zod schema → Drizzle table → migration → repository →
service. The TypeScript errors after step 1 are your to-do list.

### Check

`pnpm --filter api test` and `pnpm typecheck` pass. The web app will fail to type-check until part 2: that's
expected, and it's the list of what part 2 has to do. (Turborepo stops at the first package that fails, so the
web errors only show once `api` passes.)

---

## Part 2 · `draft` in the app

### What you're building

Drafts show in the list with a "Draft" badge and stay out of the overview, nudges and the Ghosted/Ignored filters.
A new application can be saved as a draft, and a **Mark as sent** button turns a draft into a real application.

### Why

The status logic lives in one file, `modules/job-search/lib/status.ts`. Get it right there and the list, filters
and nudges follow.

### How, step by step

1. **`statusOf`** returns `"draft"` when `app.isDraft`, before looking at steps.
2. **`isInPlay` and `silenceOf`** stay as they are: both only act on `sent` or `waiting`, so a draft is never in
   play, never nudged and never Ignored, however old.
3. **Labels and colors.** `STATUS_LABEL` in `constants.ts` gets `draft: "Draft"`. In `status-badge.tsx` it's the
   `outline` variant plus `border-dashed`, so it reads as "not real yet" next to Withdrawn (also outline).
4. **The overview leaves drafts out, in one place.** `stats`, `bySource` and `byCv` in `lib/overview.ts` count every
   application they get, so a draft would lower the reply rate and count as "sent in the last 30 days". Instead of
   fixing each, `Overview` filters once at the top (`applications.filter((a) => !a.isDraft)`) and passes only sent
   applications to every card. Its empty state checks that list too, so with only drafts you see "No
   applications yet", not cards full of zeros. In `lib/overview.ts`, `type SentStatus = Exclude<Status, "draft">`
   types `STATUSES` and the standing card's `BAR` colors, so no unused `draft` color is needed.
5. **The filter.** `lib/filter.ts`: `"draft"` in `StatusFilter`, and a "Draft" option in `STATUS_FILTERS`.
   `matchesStatus` needs no change (its last line compares `statusOf`). "All" includes drafts, so a new one is easy
   to find.
6. **The form.** `lib/draft.ts` (`toDraft`) carries `isDraft` through, and a blank form starts with
   `isDraft: false`. **Keep the timeline card on a draft**: the posting and cover letter live inside it, in the
   "applied" entry at the bottom. On a draft, the card hides the "Add event" menu and says "Not sent yet. Mark it as
   sent when you apply, then add what happens next here."; the applied entry's badge and the page header say "Saved"
   instead of "Applied".
7. **Save as draft and Mark as sent reuse the form's save.** No new server action: the API's PUT takes the whole
   application anyway. In `use-application-form.ts`, one `submit(kind, input)` does the save, and the buttons only
   change fields in what is sent, so if saving fails the form stays as it was:
   - `save`: as it is.
   - `saveDraft` (new application only): `{ ...input, isDraft: true }`.
   - `markSent` (saved draft only): `{ ...input, isDraft: false, appliedOn: today }`.
   `busy` says which button started the save, so only that one shows "Saving…", "Saving draft…" or "Marking as
   sent…". It's set *before* `startTransition`: a state update inside a transition only shows once it ends. The
   footer shows Save application + Save as draft on a new form, Mark as sent + Save draft on a draft. A dialog to
   pick the send day is left for later; the applied day can be edited after sending.
8. **Stories.** A GoodData `draft` in `components/fixtures.ts` (in `applications` too), with a posting and three
   cover letter versions in the format part 7 writes. Form: `Draft`, `SavingAsDraft`, `MarkingAsSent`,
   `MarkAsSentFails`. List: `Drafts`. Overview: `OnlyDrafts`.

### What to learn here

Keeping derived state (status) in one pure function and letting every view read it.

### Check

`pnpm typecheck`, `pnpm lint` and `pnpm --filter storybook build` pass. With `pnpm dev`, save a new application as
a draft: it shows with the badge, out of the overview. Mark it as sent and it's back, applied today.

Test against the local API (or deploy the API first): an old API's contract doesn't know `isDraft`, and zod drops
unknown fields without an error, so the draft would quietly be saved as sent.

---

## Part 3 · A long-lived token

### What you're building

`pnpm --filter api token:create --email <your email> --days 365`, which prints a sign-in token for your user.

### Why

The MCP server calls the API, and the API lets nobody in without a token. The server can't sign in with a password,
so it gets a token made for it once. It's **your** token, so the server acts as you and sees only your job search.

It's built here on `main`; the assistant plan reuses it.

### How, step by step

1. **`signToken`** in `packages/shared/src/auth-token.ts` takes `ttlSeconds = TOKEN_TTL_SECONDS` as a fourth
   parameter, after `now`, so no existing call changes. The CLI passes `undefined` for `now` to keep its default.
2. **`usersService.findByEmail(email)`**: trim and lowercase, look it up, and strip `passwordHash` before returning
   (`const { passwordHash: _, ...user } = found`), like `authenticate` does. The hash never leaves the service.
3. **`apps/api/src/core/users/create-token.cli.ts`**: `parseArgs` with `--email` and `--days` (default 365, a whole
   number of days, 1 or more). A `fail(message): never` helper prints one sentence and exits 1; because it returns
   `never`, `values.email ?? fail(...)` is typed as a plain string. It signs the same claims as sign-in (`sub`,
   `name`, `role`) with `jwtSecret()`. **Only the token goes to stdout**; the "Token for …" line goes to stderr, so
   the output can be piped into a file.
4. **A `token:create` script** in `apps/api/package.json`, like `user:create`.

The token works only against the API whose `JWT_SECRET` signed it. Your `.env.local` holds the same secret as the
live API, so a token made locally works against both. Treat it like a password: it goes in `apps/mcp/.env` (already
ignored by git), never in a committed file or a chat. There's no per-token revoke: changing `JWT_SECRET` signs
everyone out, and removing the account stops its tokens at once (every request looks the user up).

### Check

```powershell
pnpm --silent --filter api token:create --email <your email>
curl.exe -i -H "Authorization: Bearer <token>" http://localhost:4001/api/job-search/applications
```

answers 200 with your applications; with one letter of the token changed, 401. In Windows PowerShell, write
`curl.exe`: plain `curl` is an alias for `Invoke-WebRequest`, which doesn't understand `-H`.

---

## Part 4 · An MCP server with a `ping` tool

### What you're building

`apps/mcp`: a new workspace app with a server named `rynes` and one tool, `ping`, that answers "pong".

### Why

A tool that does nothing is the quickest way to get the wiring right: the SDK, stdio, how tools are registered,
how to test without Claude. After that, real tools are more of the same.

### How, step by step

1. **The app.** `apps/mcp/package.json`: name `mcp`, `"type": "module"`, scripts
   `"start": "tsx --env-file-if-exists=.env src/server.ts"` and `"typecheck": "tsc"`. A `tsconfig.json` like
   `apps/api`'s with `"include": ["src"]`. Exact versions, as everywhere in the repo.
2. **The SDK is v2: `@modelcontextprotocol/server`** (2.5.0), not the v1 `@modelcontextprotocol/sdk` package, which
   it replaces. It's built on zod 4; add `zod` at the same version as `packages/shared` so both share one copy.
3. **One file per tool.** `src/tools/ping.ts` exports `registerPing(server: McpServer)`, which calls
   `server.registerTool("ping", { description }, async () => ({ content: [{ type: "text", text: "pong" }] }))`. No
   `inputSchema`: it takes no arguments; real tools pass a `z.object({...})`. The description is written for
   Claude: it's how the model decides when to call the tool.
4. **The server.** `src/server.ts` (about 10 lines): `serveStdio` from `@modelcontextprotocol/server/stdio` takes a
   factory that creates `new McpServer({ name: "rynes", version: "0.1.0" })`, calls each `register…` and returns
   it. It's a factory because v2 serves clients on both the old and the new protocol: it creates the server once
   the client has said which one it speaks. Tools then show in Claude Code as `mcp__rynes__<name>`.
5. **Never write to stdout.** stdout *is* the conversation with Claude. A stray `console.log` breaks the
   connection. Log with `console.error` only.
6. **Settings, read late.** `src/env.ts` exports `env()`, which returns `{ apiUrl, token }` from `API_URL` and
   `RYNES_TOKEN`, trims them, drops a trailing `/` from the URL, and throws one plain sentence saying how to fix a
   missing one. Tools call it when they run, not at startup: the server always starts, and a tool that can't work
   tells Claude why, instead of Claude Code showing only "failed". Add `apps/mcp/.env.example` with both names and
   no values, and your own `apps/mcp/.env` (UTF-8 **without BOM**: with one, Node reads the first name as
   `\uFEFFAPI_URL` and it looks unset).

### What to learn here

The MCP TypeScript SDK: `McpServer`, `registerTool`, `serveStdio`, tool results.

### Check

```
pnpm --filter mcp typecheck
npx @modelcontextprotocol/inspector pnpm --silent --filter mcp start
```

opens a test page in your browser. Connect, "List tools" shows `ping`; calling it returns "pong". If the Inspector
can't start the server on Windows, put `cmd /c` before `pnpm`.

---

## Part 5 · The API client the tools share

### What you're building

`src/http.ts`: `getJson(path, schema)` and `sendJson(method, path, body, schema)`, which call the API with your
token and check the answer against a schema.

### Why

Every tool does the same three things: call the API with the token, check the status, parse the answer. Writing it
once keeps each tool small. It's also where failures become **sentences Claude can act on**: "The rynes token is no
longer valid" lets Claude tell you what to fix; a stack trace doesn't.

### How, step by step

1. **`getJson` and `sendJson`** are thin wrappers around one private `call`. They take the schema as `z.ZodType<T>`
   and return `Promise<T>`, so the caller gets the right type without a cast. `sendJson` takes `"POST" | "PUT"`.
2. **`call`** reads `apiUrl` and `token` from `env()` (part 4) inside the call, so a missing setting becomes the tool's
   answer. It sends `Authorization: Bearer <token>` and checks the JSON answer against the schema.
3. **Failures are plain `Error`s with one sentence:**
   - no answer (`fetch` rejects) → "Can't reach the rynes API at <apiUrl>. Is it running?"
   - 401 → "The rynes token is no longer valid. Make a new one with token:create."
   - any other error status → the API's own sentence, read with `ApiError` from `@repo/shared/auth`, or the status
     when it didn't send one. The API sends only the **first** problem, **without the field name**. That's fine
     here: field mistakes are caught before the call, by the SDK checking the tool's input schema (built from the
     contract in part 7), and its errors do name the field. What reaches the API's 400 is mostly the service's
     rules ("A draft can't have steps yet. Remove them, or save it as sent."), which Claude can act on.
   - a schema mismatch → "The rynes API answered in an unexpected shape.", with the details on stderr. An API
     older than the contract (no `isDraft`) shows up this way.

   `fetch` needs both the `.catch` and the `res.ok` check: it rejects only when no answer came, and a 401 or 500 is
   an answer.
4. **No helper for tool errors.** When a tool throws, the SDK catches it and answers with `isError: true` and the
   error's message. So tools just let errors through.

### Check

A throwaway `src/try.ts` calls `getJson("/api/job-search/applications", ApplicationList)` and prints how many you
have. Run it with `pnpm --filter mcp exec tsx --env-file-if-exists=.env src/try.ts`. With `$env:RYNES_TOKEN` set to
nonsense (the shell wins over `.env`) it fails with the token sentence. Delete it afterwards.

---

## Part 6 · `job_search_list_applications`

### What you're building

`src/tools/job-search-list-applications.ts`: a read tool listing your applications as compact text.

### Why

Before creating a draft, Claude should check you haven't saved that job already (same link, or same company and
role). It's also what lets you ask "which applications are still waiting?" later.

Two things decide how well Claude uses a tool: its **description** (when to call it) and its **output** (what it
answers from). Both are written for a model, not a screen.

### How, step by step

1. **One `statusOf`.** It moved from the web's `lib/status.ts` to `@repo/shared/job-search`, so the app and Claude
   can't disagree about a status. The web's `lib/status.ts` imports and re-exports it, so nothing else changed.
2. **Input:** optional `query` (company, description or link, any case) and optional `status`, the contract's
   `Status` enum. Each has a `.describe()`, which is sent to Claude. The query is a plain text search, so its
   description asks for one short piece, such as the company name.
3. **Output:** the count first, then one line per application, newest first (the API's own order):
   `2026-12-01 · Seznam.cz · Senior frontend developer · draft · https://… · id 3f2a…`. The posting and cover
   letter stay out: they're long and Claude doesn't need them to find a duplicate. With nothing to show it says so
   in words ("None of the 12 saved applications match."), because an empty answer could also mean a failure.
4. **Description:** what the tool does, then when to use it ("to check whether a job is already saved before
   creating one, or to answer questions about applications"). `annotations: { readOnlyHint: true }` tells the client
   it changes nothing.
5. **Register it** in `server.ts` with `registerListApplications(server)`.

### Check

In the Inspector, call it with no input, with a company you have in capitals, with `query: "nope"`, and with
`status: "draft"`.

---

## Part 7 · `job_search_create_application`

### What you're building

`src/tools/job-search-create-application.ts`: the write tool. It creates a draft from a job link, and also a sent
application with its history (for the Excel import).

### Why

One tool for both keeps the server small, and the API already knows how to save either.

### How, step by step

1. **Input schema.** Build it from the contract, so it can't drift: `ApplicationInput` without `posting`,
   `coverLetter`, `cvId`, plus:
   - `postingHtml: string`: the posting as simple HTML.
   - `coverLetters: { title: string; html: string }[]`: the versions, 0 to 4.
   - `isDraft` defaults to `true` (`ApplicationInput.shape.isDraft.default(true)`), `appliedOn` to today
     (Europe/Prague), `contacts`, `events`, `source`, `link`, `description`, `note` default to empty.
   - **Today in Prague.** `todayKey` exists twice, in `apps/api/src/core/days.ts` and `apps/web/src/lib/days.ts`,
     and the MCP server can import neither. Move it into `packages/shared/src/days.ts` (next to `DayKey`) and have
     all three import it from `@repo/shared/days`.
   Give each field a `.describe()`: the descriptions are how Claude learns what goes where ("source: where the job
   was found, such as jobs.cz, LinkedIn, Startupjobs, a referral").
2. **The cover letter field.** Join the versions into one HTML string: `<h3>Version 1 · {title}</h3>{html}` for
   each, with an empty `<p></p>` between them.
3. **Allowed HTML.** The app keeps only `p, br, h3, b, i, u, ul, ol, li, blockquote` and `a` with an http(s) link
   when it shows the text (`modules/job-search/lib/html.ts`); `h2`/`h4` become `h3`, `strong`/`em` become `b`/`i`,
   and anything else (tables, spans) is reduced to its text. Say so in the description of both HTML fields, so
   Claude writes clean HTML instead of having it stripped later.
4. **Call** `POST /api/job-search/applications` through the part 5 client.
5. **Output:** one short confirmation with the app link to the new record:
   "Saved draft: Seznam.cz · Senior frontend developer. https://<your-web>/job-search/applications/<id>".
   Read the web URL from a `WEB_URL` setting: add `webUrl` to `env()` (part 4), and `WEB_URL=` to `.env.example`
   and your `.env` (`http://localhost:4000` locally).
6. **Description**, roughly: "Creates a job application. For a job the user hasn't applied to yet, keep isDraft
   true and leave events empty (the API refuses steps on a draft). Check with job_search_list_applications first
   that it isn't saved already."

### What to learn here

Deriving a tool's input from the shared contract, and writing descriptions that steer the model.

### Check

In the Inspector, create a draft with two short cover letters. It shows in the app with the Draft badge and both
versions in the cover letter field. Delete it in the app.

---

## Part 8 · Plug it into Claude Code

### What you're building

A `.mcp.json` at the repo root, so Claude Code in this project starts the server by itself.

### How, step by step

1. **The file:**
   ```json
   {
     "mcpServers": {
       "rynes": {
         "command": "fnm",
         "args": ["exec", "--using=26", "pnpm", "--silent", "--filter", "mcp", "start"]
       }
     }
   }
   ```
   `fnm exec --using=26` because Node comes from fnm and is on PATH only in shells where fnm was activated; Claude
   Code starts the server without that, and plain `pnpm` fails with "'node' is not recognized". pnpm is a real
   `pnpm.exe` (WinGet), so no `cmd /c` is needed. `--silent` because pnpm would otherwise print its own lines to
   stdout and break the conversation (part 4, step 5). Each argument is its own string: Claude Code runs the
   command without a shell.
2. **The token stays out of it.** `.mcp.json` is committed; the token lives in `apps/mcp/.env`, which the start
   script reads (`pnpm --filter mcp` runs it inside `apps/mcp`, so `.env` is found there).
3. **Local or live.** `API_URL` and `WEB_URL` in `apps/mcp/.env` decide where drafts go. Keep them on localhost
   while you build; switch to the live URLs only after the API and the web with parts 1 and 2 are deployed (see
   "Decisions already made").
4. **Approve it.** The next time you start Claude Code here, it asks whether to trust the project's `rynes`
   server. Say yes. `/mcp` shows it as connected, with its three tools.

### Check

Ask Claude Code "how many job applications do I have?" It calls `mcp__rynes__job_search_list_applications` and
answers.

---

## Part 9 · The `/job-draft` skill

### What you're building

`.claude/skills/job-draft/SKILL.md`: a saved recipe, so `/job-draft <link>` always does the job the same way. A skill
rather than a command file because it's a folder: the profile and letter examples it reads sit next to it.
`disable-model-invocation: true` makes it run only when you type it, since it writes to your data.

### Why

The tools give Claude the ability; the command gives it the recipe. Without it you'd retype "read this, check for
duplicates, write three letters, Czech or English…" every time.

### How, step by step

`SKILL.md` is plain instructions, with `$ARGUMENTS` where the link goes. It should tell Claude to:

1. **Read the posting** at `$ARGUMENTS` with WebFetch. If the page needs a sign-in (LinkedIn does), stop and ask
   you to paste the posting's text.
2. **Check for duplicates** with `job_search_list_applications` (same link, or same company and role). If found,
   say so and stop.
3. **Fill the fields:** company; source from the link's site; a description line (role, place, remote or not,
   salary if given, under 200 characters); the posting as clean HTML; contacts if the posting names a recruiter.
4. **Write the cover letters**, in the posting's language: say three versions (short and direct, the story of
   why this company, and one built on the role's main requirements), each under 250 words, never inventing
   experience you don't have.
5. **Save** with `job_search_create_application` and reply with one line and the app link.

**What Claude knows about you.** Good letters need your background. The skill reads two files next to it:
`profile.md` (the CV, plus what you're looking for) and `cover-letter-examples.md` (letters you sent, for your
voice). Both are in `.gitignore`: they're personal. Later, a `job_search_list_cvs` tool could give Claude your latest CV instead.

### Check

`/job-draft <a real jobs.cz link>` creates a draft you'd actually send, with three letters to pick from.

---

## Part 10 · Import the Excel list

### What you're building

Nothing new: a chat.

### How

Give Claude the `.xlsx` file. It shows how it'll map your columns, asks about anything unclear (what each status
means as a timeline step, rows without a date), and then creates the applications one by one with
`job_search_create_application` and `isDraft: false`. Do a few rows first and check them in the app before the
rest.

### Check

The list in the app matches your sheet, and the overview's numbers look right.

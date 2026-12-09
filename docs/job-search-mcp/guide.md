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
| 0 | MCP in plain words | reading | [ ] |
| 1 | `draft` in the contract and the API | `packages/shared`, `apps/api` | [ ] |
| 2 | `draft` in the app | `apps/web` | [ ] |
| 3 | A long-lived token | `apps/api` | [ ] |
| 4 | An MCP server with a `ping` tool | `apps/mcp` | [ ] |
| 5 | The API client the tools share | `apps/mcp/src` | [ ] |
| 6 | `job_search_list_applications` | `apps/mcp/src/tools` | [ ] |
| 7 | `job_search_create_application` | `apps/mcp/src/tools` | [ ] |
| 8 | Plug it into Claude Code | `.mcp.json` | [ ] |
| 9 | The `/job-draft` command | `.claude/commands` | [ ] |
| 10 | Import the Excel list | a chat with Claude | [ ] |

Parts 1 and 2 are a normal app feature and work on their own: you can mark a draft by hand before any MCP exists.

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
- **The server lives in `apps/mcp`**, its own workspace app. The assistant step 2 guide points here.
- **Transport is stdio**: Claude Code starts the server as a child process. Nothing listens on a port.
- **Tools call the API, never the database.** The API already checks every input against `ApplicationInput`,
  files it under the token's user, and keeps job searches private. The tools get all that for free.
- **Tool names** follow `<module>_<verb>_<thing>`. In Claude Code they appear as `mcp__rynes__job_search_…`.
- **The API the tools call is the live one** (your Vercel API URL), so drafts land in the app on your phone. For
  testing you can point `API_URL` at `http://localhost:4001` with `pnpm dev` running.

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

1. **The contract.** In `ApplicationInput`, add `isDraft: z.boolean()`. Add `"draft"` to `Status`:
   `z.enum(["draft", "sent", ...Outcome.options])`. Not to `Outcome`: a timeline step can't end in "draft".
   Update the comment on `Status` to say a draft is a job you haven't applied to yet.
2. **What `appliedOn` means for a draft.** It stays required: for a draft it's the day you saved it, and "Mark as
   sent" (part 2) moves it to the day you send. That keeps the column `not null` and the sorting simple.
3. **The table.** In `apps/api/src/modules/job-search/schema.ts`, add `isDraft: boolean().notNull().default(false)`
   to `jobSearchApplications`. Every existing row becomes "not a draft", which is right.
4. **The migration.** `pnpm --filter api db:generate`, read the SQL in `apps/api/drizzle/` (it should be one
   `ALTER TABLE … ADD COLUMN "is_draft" boolean DEFAULT false NOT NULL`), then `pnpm --filter api db:migrate`.
5. **The repository.** `drizzle-repository/applications.ts` maps rows to `Application` and back. Add the field in
   both directions.
6. **A rule in the service.** A draft has no history yet, so `service/applications.ts` rejects a draft that has
   timeline steps (`events.length > 0`) with a plain message: "A draft can't have steps yet. Mark it as sent
   first." Use the existing errors in `service/errors.ts`.
7. **Tests.** In `service/services.test.ts`: a draft saves and reads back as a draft; a draft with a step is
   refused.

### What to learn here

How one contract change flows through a monorepo: zod schema → Drizzle table → migration → repository →
service. The TypeScript errors after step 1 are your to-do list.

### Check

`pnpm --filter api test` and `pnpm typecheck` pass. The web app will fail to type-check until part 2: that's
expected, and it's the list of what part 2 has to do.

---

## Part 2 · `draft` in the app

### What you're building

Drafts show in the list with a "Draft" badge, stay out of the stats, nudges and the Ghosted/Ignored filters, and a
**Mark as sent** button turns one into a real application.

### Why

The status logic lives in one file, `modules/job-search/lib/status.ts`. Get it right there and the list, filters
and overview follow.

### How, step by step

1. **`statusOf`** returns `"draft"` first when `app.isDraft`, before looking at steps.
2. **`isInPlay`** stays as it is: it checks for `sent` or `waiting`, so a draft is already out of play. Check that
   `silenceOf` returns `null` for a draft (it only looks at `sent` and `waiting` too).
3. **Labels and colors.** `STATUS_LABEL` in `constants.ts` gets `draft: "Draft"`. In `status-badge.tsx`, give it
   the `outline` variant with a dashed border, so it reads as "not real yet" next to Withdrawn (also outline).
4. **The overview.** `lib/overview.ts`: add `"draft"` to `STATUSES` if you want drafts in the breakdown, and leave
   them out of the totals ("applications sent", response rate). A job you haven't applied to isn't an
   application yet.
5. **The filter.** `lib/filter.ts`: a "Drafts" option in the status filter. Decide whether "All" includes drafts
   (recommended: yes, so a new draft is easy to find).
6. **The form.** `lib/draft.ts` (`toDraft`) carries `isDraft` through. A new application from the app's own form
   starts with `isDraft: false`, so nothing changes for you there. Hide the timeline card while editing a draft
   (the service refuses steps on a draft anyway).
7. **Mark as sent.** On a draft's detail page, a button that saves it with `isDraft: false` and `appliedOn` set to
   today (Europe/Prague). It's a server action like the others in `actions/applications.ts`: check the session,
   `safeParse`, pending and failure states. A small dialog asking for the send day (default today) is a nice extra.
8. **Stories.** `application-list.stories.tsx` gets a row that's a draft; `overview.stories.tsx` gets a fixture
   with drafts in it so you can see they're left out. Add a draft to `components/fixtures.ts`.

### What to learn here

Keeping derived state (status) in one pure function and letting every view read it.

### Check

`pnpm typecheck`, `pnpm lint` and `pnpm --filter storybook build` pass. Mark an old application as a draft
directly in the database (or via a story), and it shows with the badge, out of the stats. Mark it as sent and it's
back.

---

## Part 3 · A long-lived token

### What you're building

`pnpm --filter api token:create --email <your email> --days 365`, which prints a sign-in token for your user.

### Why

The MCP server calls the API, and the API lets nobody in without a token. The server can't sign in with a password,
so it gets a token made for it once. It's **your** token, so the server acts as you and sees only your job search.

This is exactly Part 3 of the assistant step 1 guide (on `feature/assistant`). Follow that part, and tick it there
too when it's done.

### How, in short

1. `signToken` in `packages/shared/src/auth-token.ts` takes an optional `ttlSeconds` (default
   `TOKEN_TTL_SECONDS`).
2. `usersService.findByEmail` (lowercase the email first).
3. `apps/api/src/core/users/create-token.cli.ts`, written like `create-user.cli.ts`.
4. A `token:create` script in `apps/api/package.json`.

The token works only against the API whose `JWT_SECRET` signed it. Your `.env.local` holds the same secret as the
live API, so a token made locally works against both. Treat it like a password: it goes in `apps/mcp/.env` (already
ignored by git), never in a committed file.

### Check

```
curl -H "Authorization: Bearer <token>" https://<your-api>/api/job-search/applications
```
answers 200 with your applications.

---

## Part 4 · An MCP server with a `ping` tool

### What you're building

`apps/mcp`: a new workspace app with a server named `rynes` and one tool, `ping`, that answers "pong".

### Why

A tool that does nothing is the quickest way to get the wiring right: the SDK, stdio, how tools are registered,
how to test without Claude. After that, real tools are more of the same.

### How, step by step

1. **The app.** `apps/mcp/package.json` (name `mcp`, `"type": "module"`, `@repo/shared: workspace:*`), a
   `tsconfig.json` like `apps/api`'s, and a `typecheck` script so Turborepo checks it.
2. **The SDK.** Add `@modelcontextprotocol/sdk` with an exact version (the repo pins versions). It uses zod for
   input schemas; check the version you pick works with zod 4, which this repo uses.
3. **The server.** `src/server.ts`: create an `McpServer({ name: "rynes", version })`, register the tools, connect
   a `StdioServerTransport`. About 15 lines.
4. **One file per tool.** `src/tools/ping.ts` exports a function that registers the tool on the server. `server.ts`
   imports and calls each one.
5. **Never write to stdout.** stdout *is* the conversation with Claude. A stray `console.log` breaks the
   connection. Log with `console.error` only.
6. **A start script**: `"start": "tsx --env-file-if-exists=.env src/server.ts"`.
7. **Settings.** `src/env.ts` reads `API_URL` and `RYNES_TOKEN` and fails with a plain sentence if one is
   missing. Add an `apps/mcp/.env.example` with both names and no values.

### What to learn here

The MCP TypeScript SDK: `McpServer`, `registerTool`, the stdio transport, tool results.

### Check

```
npx @modelcontextprotocol/inspector pnpm --silent --filter mcp start
```
opens a test page in your browser. "List tools" shows `ping`; calling it returns "pong".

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

1. Build the URL from `API_URL`, send `Authorization: Bearer RYNES_TOKEN`, `schema.parse` the JSON answer with the
   `@repo/shared/job-search` schemas.
2. Turn failures into a small error type with a plain sentence:
   - network error → "Can't reach the rynes API."
   - 401 → "The rynes token is no longer valid. Make a new one with token:create."
   - 400 → the API's own message and field errors. These matter most: they tell Claude which field to fix
     ("description: Keep it under 200 characters.") so it can retry by itself.
   - a schema mismatch → "The rynes API answered in an unexpected shape."
3. A helper that turns a thrown error into a tool result with `isError: true` and that sentence, so every tool
   handles failure the same way.

### Check

A throwaway script calls `getJson("/api/job-search/applications", ApplicationList)` and prints how many you have.
With a nonsense token it prints the token sentence. Delete it afterwards.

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

1. **Input:** optional `query` (matches company, description, link) and optional `status`.
2. **Output:** one line per application, newest first, nothing more than needed:
   `2026-12-01 · Seznam.cz · Senior frontend developer · draft · https://… · id 3f2a…`. Leave out the posting and
   cover letter: they're long and Claude doesn't need them to find a duplicate.
3. **Status:** work it out the same way the web does: draft first, then the last step's outcome, else sent. It's
   three lines; if you want one shared copy, move `statusOf` into `@repo/shared/job-search` and have the web
   import it from there.
4. **Description**, roughly: "Lists the user's job applications, newest first, one line each. Use it to check
   whether a job is already saved before creating one, or to answer questions about applications."

### Check

In the Inspector, call it with no input and with `query: "seznam"`.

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
   - `isDraft` defaults to `true`, `appliedOn` to today (Europe/Prague), `contacts`, `events`, `source`, `link`,
     `description`, `note` default to empty.
   Give each field a `.describe()`: the descriptions are how Claude learns what goes where ("source: where the job
   was found, such as jobs.cz, LinkedIn, Startupjobs, a referral").
2. **The cover letter field.** Join the versions into one HTML string: `<h3>Version 1 · {title}</h3>{html}` for
   each, with an empty `<p></p>` between them.
3. **Allowed HTML.** The app keeps only `p, br, h3, b, i, u, ul, ol, li, a, blockquote` and drops the rest when it
   shows the text (`modules/job-search/lib/html.ts`). Say so in the description of both HTML fields, so Claude
   writes clean HTML instead of having it stripped later.
4. **Call** `POST /api/job-search/applications` through the part 5 client.
5. **Output:** one short confirmation with the app link to the new record:
   "Saved draft: Seznam.cz · Senior frontend developer. https://<your-web>/job-search/applications/<id>".
   Read the web URL from a `WEB_URL` setting.
6. **Description**, roughly: "Creates a job application. For a job the user hasn't applied to yet, keep isDraft
   true and leave events empty. Check with job_search_list_applications first that it isn't saved already."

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
       "rynes": { "command": "cmd", "args": ["/c", "pnpm", "--silent", "--filter", "mcp", "start"] }
     }
   }
   ```
   `cmd /c` because on Windows `pnpm` is a `.cmd` file that can't be started directly. `--silent` because pnpm
   would otherwise print its own lines to stdout and break the conversation (part 4, step 5).
2. **The token stays out of it.** `.mcp.json` is committed; the token lives in `apps/mcp/.env`, which the start
   script reads.
3. **Approve it.** The next time you start Claude Code here, it asks whether to trust the project's `rynes`
   server. Say yes. `/mcp` shows it as connected, with its three tools.

### Check

Ask Claude Code "how many job applications do I have?" It calls `mcp__rynes__job_search_list_applications` and
answers.

---

## Part 9 · The `/job-draft` command

### What you're building

`.claude/commands/job-draft.md`: a saved prompt, so `/job-draft <link>` always does the job the same way.

### Why

The tools give Claude the ability; the command gives it the recipe. Without it you'd retype "read this, check for
duplicates, write three letters, Czech or English…" every time.

### How, step by step

The command file is plain instructions, with `$ARGUMENTS` where the link goes. It should tell Claude to:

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

**What Claude knows about you.** Good letters need your background. Keep a short profile (experience, strengths,
what you're looking for, the tone you like) in `.claude/job-profile.md`, and have the command read it. Add that
path to `.gitignore`: it's personal. Later, a `job_search_list_cvs` tool could give Claude your latest CV instead.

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

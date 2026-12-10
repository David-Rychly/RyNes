# Assistant · Step 1: chat with Claude through Legion

## What we're building and why

At the end of this step you open rynes on your phone, tap the assistant, write a message, and a few seconds later
Claude answers in the chat. The answer doesn't come from an API key or from a cloud service. It comes from Claude
Code running on **Legion**, your own PC at home, logged in with **your Claude subscription**, working inside a copy
of the rynes repo.

Why this way?

- **Your subscription pays.** Claude Code (the `claude` command) is the one official way to use a Claude
  subscription from your own code, by running it headless. The Claude API would need an API key and is billed
  separately.
- **Claude works in the repo.** Because it runs inside the rynes folder, it reads `AGENTS.md` and the code, so
  later (steps 2 and 3) it knows which data exists and what shape it has.
- **Nothing at home is exposed.** Legion never accepts incoming connections. It only calls out to the rynes API,
  the same way your browser does. No port forwarding, no tunnels.

In step 1 Claude can only **read the repo**. It has no access to your data yet (that's step 2) and can't change
anything (step 3 adds one write, behind your approval). That keeps the first step about one thing: getting the
plumbing between your phone and Legion right.

**Done when** you ask a question on your phone and get Claude's answer, and the chat tells you when Legion is
offline.

Diagram: [Rynes assistant flow, page "Step 1 · Chat"](https://claude.ai/artifact/NxRi7UduyMtLG6qbPjmRSp)

## How to use this guide

The step is split into small parts. Each part explains **what** you build, **why** it's needed, **how** to build it
in detail, and how to **check** it works. Do them in order: each one builds on the one before.

For every part you can tell Claude:

- **"Guide me through part N"**: Claude explains the idea, you write the code, Claude reviews it and answers
  questions. Best for learning.
- **"Do part N"**: Claude writes it, then walks you through what it did and why. Best when the part is boring or
  you're short on time.

Mix freely. Tick the box in the table when the part's check passes.

| # | Part | Where | Done |
|---|------|-------|------|
| 0 | Legion ready: Claude Code on your subscription | Legion | [ ] |
| 1 | The contract: the shapes both apps agree on | `packages/shared` | [ ] |
| 2 | Tables and migration: where messages live | `apps/api` | [ ] |
| 3 | A long-lived token for the bridge | `apps/api` | [x] |
| 4 | API for you: read the chat, send a message | `apps/api` | [ ] |
| 5 | API for the bridge: take work, report back | `apps/api` | [ ] |
| 6 | A bridge that only echoes | `apps/bridge` | [ ] |
| 7 | A bridge that runs Claude | `apps/bridge` | [ ] |
| 8 | The chat page | `apps/web` | [ ] |
| 9 | The chat bubble | `apps/web` | [ ] |
| 10 | Ship it and run the bridge on Legion | Vercel, Legion | [ ] |

Parts 1 to 7 need no UI at all: you can test everything with `curl`. That's on purpose. When the chat page comes
in part 8, the hard part already works, and any bug you see is a UI bug.

## The big picture

There are four players:

1. **Your phone** shows the rynes web app (`apps/web`), like any other page.
2. **The rynes API** (`apps/api`, on Vercel) stores the conversation in **Neon** (Postgres).
3. **The bridge** (`apps/bridge`, new) is a small Node program on Legion. It keeps asking the API "is there a
   message for me?", and when there is, it runs Claude.
4. **Claude Code** (`claude -p`) runs on Legion, in the rynes folder, and produces the answer.

```
phone ─► web /assistant ─► API /api/assistant ─► Neon (assistant_threads, assistant_messages, assistant_bridge)
                                ▲
                    long-poll   │  "any work?" · "here's the text so far" · "done"
                                │
                     Legion: apps/bridge ─► claude -p (in the rynes folder, your subscription)
```

### A message's life

The trick that makes everything simple: when you send a message, the API immediately creates **two rows**: your
message, and an **empty reply** with status `pending`. The reply row is the "job". Everyone just watches that one
row change:

```
you send   ─► your message (done)  +  reply (pending, empty text)
bridge     ─► takes the job:          reply pending ─► running
claude     ─► writes:                 reply text grows, a little at a time
finished   ─►                         reply running ─► done        (or ─► failed, with an error)
```

Your phone only has to re-read the chat every second or two while the last reply is `pending` or `running`. No
WebSockets, no push. The bridge and the phone never talk to each other directly; the database row is the meeting
point.

### Why "long-polling"?

The bridge needs to learn about new messages quickly, but Legion can't receive connections, and the API runs on
Vercel, where a function can't keep a connection open forever (so no WebSockets). The answer is **long-polling**:

- The bridge sends "any work for me?".
- The API doesn't answer right away. It waits up to ~20 seconds, checking the database every second.
- As soon as a message appears, it answers with it. If nothing comes, it answers "nothing" after 20 s.
- The bridge immediately asks again.

So the bridge is "always listening", a new message is picked up within about a second, and the API never needs to
reach Legion. As a bonus, every "any work?" call tells the API that Legion is alive, which is how the chat knows to
say "Legion is offline".

### Decisions already made

- Module id `assistant` everywhere: folders, `/api/assistant`, `@repo/shared/assistant`, tables `assistant_*`.
- Admin only: it's your subscription and your machine. Web: `adminOnly: true` in `module.ts`. API:
  `requireRole("admin")`.
- The bridge signs its requests with a long-lived token for your admin user (part 3).
- Claude remembers the conversation itself (its "session"). The bridge only sends the new message plus
  `--resume <sessionId>`, so we never resend the whole history.
- Step 1 tools: `Read`, `Grep`, `Glob`. Claude can look at the code, not change it or run commands.

---

## Part 0 · Legion ready

### What you're building

Nothing in the repo yet. You prepare Legion so it can run Claude Code without anyone at the keyboard, and you get a
feel for the output the bridge will read later.

### Why

Everything else depends on this working. And it's the one part only you can do: logging in with your Claude
account happens in a browser on Legion. Doing it by hand first also shows you exactly what the bridge will see,
which makes part 7 much easier to understand.

### How, step by step

1. **Node and pnpm.** Install them the same way as on this machine (fnm, then `corepack enable` or install pnpm).
   Clone the rynes repo somewhere stable, for example `C:\code\rynes-family-app`, and run `pnpm install`. This copy
   is where Claude will work, so keep it on `main` and pull from time to time.
2. **Claude Code.** Install it (the native installer for Windows, or `npm i -g @anthropic-ai/claude-code`). Then,
   inside the repo folder, run `claude` and type `/login`. Pick **your Claude account** (Pro/Max subscription), not
   "API key". A browser opens, you confirm, done.
3. **No API key around.** Make sure the environment variable `ANTHROPIC_API_KEY` is **not** set on Legion. If it
   were, Claude Code would use it and bill the API instead of your subscription.
4. **Try print mode.** `-p` ("print") means: take one prompt, do the work, print the result, exit. No interactive
   screen. Run, in the repo folder:
   ```
   claude -p "In one sentence, what is this repo?" --output-format stream-json --verbose --allowedTools "Read,Grep,Glob"
   ```
   - `--output-format stream-json` prints one JSON object per line while it works, instead of only the final text.
     That's what lets us show the reply growing on your phone.
   - `--verbose` is required together with `stream-json` in print mode.
   - `--allowedTools` lists the tools Claude may use without asking. In print mode there's nobody to ask, so
     anything not listed is simply refused. This is our safety fence.
5. **Read the lines.** You'll see roughly:
   - `{"type":"system","subtype":"init","session_id":"…",…}`: the start. Note the `session_id`.
   - `{"type":"assistant","message":{"content":[{"type":"text","text":"…"}]}}`: Claude's text (and, when it uses
     a tool, `tool_use` items).
   - `{"type":"result","subtype":"success","result":"…","is_error":false,"session_id":"…"}`: the end, with the
     final answer.
6. **Try memory.** Run again with `--resume <that session_id>` and the prompt "What did you just tell me?". It
   should remember. This is how the chat will keep context between your messages.
7. **Find the executable.** Run `where claude`. If it's `claude.exe` (native installer), Node can start it
   directly. If it's `claude.cmd` (npm), starting it from Node on Windows needs a small extra step. Write down
   which one you have; part 7 needs it.

### What to learn here

Claude Code's print mode, its stream-json events, sessions and `--resume`, and `--allowedTools` as the fence
around what Claude may do.

### Check

The second call remembers the first, and you know where `claude` lives.

---

## Part 1 · The contract

### What you're building

`packages/shared/src/assistant.ts`: zod schemas describing every piece of data that travels between the web, the
API and the bridge.

### Why

Three programs will talk to each other. If each one guessed the shape of the data, they'd drift apart and break in
confusing ways. In this repo the rule is **contract first**: one zod schema is the single source of truth. The API
validates what it receives with it, the web validates the form with it, and the bridge checks the API's answers
with it. TypeScript types come from the same schemas (`z.infer`), so a change shows up as a type error everywhere
at once.

### How, step by step

1. **Small enums first.** `MessageRole` is `"user" | "assistant"`. `MessageStatus` is
   `"pending" | "running" | "done" | "failed"`, the life of a reply described above.
2. **`Message`**: `{ id, role, text, status, error: string | null, createdAt }`. `error` holds a short reason when
   a reply failed ("Legion stopped answering"). Dates travel as ISO strings.
3. **`Chat`**: what the chat page needs in one request:
   `{ threadId, messages: Message[], bridge: { online: boolean, lastSeenAt: string | null } }`. One request means
   one loading state and one error state on the page, simpler than three.
4. **`SendMessageInput`**: `{ text }`. Trim it, require 1 to 4000 characters, and give each rule a short plain
   message ("Write a message first.", "Keep it under 4000 characters."). The form shows these messages as they are.
5. **What the bridge sends and receives:**
   - `BridgeJob` `{ messageId, threadId, sessionId: string | null, prompt }`: one piece of work. `sessionId` is
     null for the first message of a thread.
   - `BridgeProgress` `{ text, sessionId? }`: "here's the reply so far".
   - `BridgeDone` `{ text, sessionId }` and `BridgeFailure` `{ error }`.
6. Export each schema and its type with the same name, like the other contracts do (`export const Message = …;
   export type Message = z.infer<typeof Message>;`).

Nothing to register: `@repo/shared` exports every file under `src/` (`"./*"` in its `package.json`), so
`@repo/shared/assistant` works as soon as the file exists.

### What to learn here

Designing data before code; how one schema serves the form, the server action, the API and the bridge.

### Check

`pnpm --filter @repo/shared typecheck` passes.

---

## Part 2 · Tables and migration

### What you're building

`apps/api/src/modules/assistant/schema.ts` with three tables, and a migration that creates them in Neon.

### Why

The conversation has to live somewhere both the phone (through the API) and the bridge can see it. The database is
that meeting point. Each module owns its tables, prefixed with its id, so these are `assistant_*`.

### How, step by step

1. **`assistant_threads`**: one conversation.
   - `id` uuid, `userId` → `users.id` (on delete cascade: removing a user removes their chats),
     `claudeSessionId` text, null until Claude has answered once, `createdAt`.
   - Why `claudeSessionId` here? Claude's memory of the conversation lives on Legion, under this id. The bridge
     needs it for `--resume` on the next message.
2. **`assistant_messages`**: every message, yours and Claude's.
   - `id`, `threadId` → threads (cascade), `role` enum, `text` (default `""`, a reply starts empty), `status` enum,
     `error` text null, `createdAt`, `updatedAt`.
   - An index on `(status, createdAt)`: the bridge's "find the oldest pending reply" query looks exactly there,
     and the index keeps it fast however long the history gets.
3. **`assistant_bridge`**: a single row, `id` text primary key (`"legion"`), `lastSeenAt` timestamp. Every claim
   updates it; the chat reads it to say online or offline.
4. Write them like `modules/tasks/schema.ts`: `pgEnum` for the enums (named `assistant_…`), camelCase keys (Drizzle
   turns them into snake_case columns).
5. Run `pnpm --filter api db:generate`. Drizzle compares the schema with the last migration and writes new SQL to
   `apps/api/drizzle/`. **Read that SQL**: it should only create two enums, three tables and an index. Nothing
   dropped, nothing altered.
6. Run `pnpm --filter api db:migrate` to apply it.

**Careful:** your `.env.local` points at the production Neon database (see the memory notes). That's fine here,
because this migration only adds new tables. Never apply a migration that drops or changes existing columns
without thinking twice.

### What to learn here

Drizzle tables and enums, foreign keys with cascade, why an index exists, and the generate → review → migrate loop.

### Check

The three tables exist in Neon (the Neon console's table view, or `psql`).

---

## Part 3 · A long-lived token

**Done on `main` (2026-12-10)** as part 3 of `docs/job-search-mcp/guide.md`: `token:create` exists. Merge `main`
into this branch instead of building it again.

### What you're building

A command, `pnpm --filter api token:create --email <your email> --days 365`, that prints a sign-in token for your
user.

### Why

The bridge calls the API, and the API lets nobody in without a token (`authenticate` in
`core/auth/middleware.ts`). The bridge can't log in with a password like you do in the browser, so it gets a
token made for it once.

Making it **your** token (not a special "robot" account) has a nice effect: the bridge acts as you, so every
existing role check just works, and in step 2 Claude sees exactly the data you see.

Because `authenticate` looks the user up on every request, the token stops working the moment your user is
removed. A single token can't be revoked yet otherwise; that's acceptable for now and noted for later.

### How, step by step

1. **Let `signToken` take a lifetime.** In `packages/shared/src/auth-token.ts`, `signToken` always uses
   `TOKEN_TTL_SECONDS` (30 days). Add an optional `ttlSeconds` parameter that defaults to it, so normal sign-ins
   don't change.
2. **Find users by email.** The users repository has `findByEmail`; the service doesn't expose it yet. Add a small
   `findByEmail` to `usersService` (lowercase the email first, like `authenticate` does).
3. **The CLI.** Next to `core/users/create-user.cli.ts`, add `create-token.cli.ts`: read `--email` and `--days`
   with `parseArgs`, find the user, refuse if not found, then
   `signToken({ sub: user.id, name: user.name, role: user.role }, jwtSecret(), …)` and print the token.
4. **The script.** In `apps/api/package.json`, add `token:create`, written like `user:create` (it needs
   `.env.local` for `JWT_SECRET` and `DATABASE_URL`).

Treat the printed token like a password: it goes into the bridge's `.env` file, never into git.

### What to learn here

How the app's JWTs are built and checked, and why the API re-checks the user on every request.

### Check

```
curl -H "Authorization: Bearer <token>" http://localhost:4001/api/fitness/templates
```
answers 200 with your templates (with `pnpm dev` running).

---

## Part 4 · API for you

### What you're building

The routes the chat page calls, in `apps/api/src/modules/assistant/`: `router.ts`, `service.ts`, `repository.ts`
and `drizzle-repository.ts`, plus one entry in `apps/api/src/modules/registry.ts`.

### Why

The web never touches the database; it always goes through the API, which checks who you are. We build your side
of the API before the bridge's side because then you can create real "jobs" with curl and watch them, before any
bridge exists.

The layering is the same as every module here:

- the **router** reads the request, validates it with the contract, calls the service, sends the answer;
- the **service** holds the rules ("only one reply in progress at a time");
- the **repository** is the only place with database queries.

### How, step by step

All routes use `requireRole("admin")` and always work on the **signed-in user's** threads, never someone else's.

1. **`GET /api/assistant/chat`**: returns a `Chat`.
   - Find your latest thread; if you have none, create one. So the page never has to handle "no thread".
   - Load its messages, oldest first.
   - Read `assistant_bridge.lastSeenAt`; `online` is true when it's less than 30 seconds ago.
2. **`POST /api/assistant/messages`** with `{ text }`:
   - Validate with `SendMessageInput`; a 400 with the first issue's message otherwise (copy the pattern from
     `tasks/router.ts`).
   - If the thread already has a reply that's `pending` or `running`, answer **409** "Wait for the answer first."
     One conversation can only have one Claude working on it.
   - Otherwise, in **one transaction**, insert your message (`status: done`) and the empty reply
     (`status: pending`). One transaction means you can never end up with your message saved but no job, or the
     other way round.
   - Return the updated `Chat`.
3. **`POST /api/assistant/threads`**: "start over". Creates a new thread and returns its empty `Chat`. The next
   message then starts a fresh Claude session: useful when a conversation gets long or confused.
4. **Errors.** Like `TaskError` in tasks, an `AssistantError` with a status, and an error handler at the end of the
   router that turns it into `{ error }`.
5. Add `{ id: "assistant", router: assistantRouter }` to `apps/api/src/modules/registry.ts`.

### What to learn here

The router → service → repository split, transactions, scoping data to the signed-in user, `requireRole`.

### Check

With `pnpm dev` running and your token from part 3:

```
curl -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"text":"Hello"}' http://localhost:4001/api/assistant/messages
curl -H "Authorization: Bearer $TOKEN" http://localhost:4001/api/assistant/chat
```

You see two messages: yours (`done`) and an empty reply (`pending`), and `bridge.online: false`. Sending again
gives 409.

---

## Part 5 · API for the bridge

### What you're building

The routes Legion calls, under `/api/assistant/bridge/`: take a job, report the text so far, finish or fail.

### Why

This is the other half of the meeting point: the bridge picks up pending replies and fills them in. Two things need
care:

- **Taking a job safely.** If two bridges ever ran at once (say you start one by mistake on this machine too), both
  must not grab the same reply. Postgres has an exact tool for "take the oldest free row and lock it":
  `FOR UPDATE SKIP LOCKED`.
- **Crashes.** If Legion turns off mid-answer, a reply would stay `running` forever and your chat would be stuck.
  So old `running` replies are marked failed automatically.

### How, step by step

All routes use `requireRole("admin")`, so they accept the token from part 3.

1. **`POST /bridge/claim`**: "any work for me?"
   - First, set `assistant_bridge.lastSeenAt = now()` (insert the row if it doesn't exist). This is the
     heartbeat.
   - Then mark stale work: `running` replies whose `updatedAt` is older than 10 minutes become `failed` with the
     error "Legion stopped answering. Try again."
   - Then try to claim, up to ~20 seconds: try, if nothing wait 1 s, try again. The claim is one SQL statement:
     ```sql
     update assistant_messages set status = 'running', updated_at = now()
     where id = (select id from assistant_messages
                 where role = 'assistant' and status = 'pending'
                 order by created_at limit 1
                 for update skip locked)
     returning *;
     ```
     The inner select finds the oldest pending reply and locks it; `skip locked` makes a second bridge skip rows
     already being taken instead of waiting. The outer update flips it to `running` in the same step. Write it with
     Drizzle's `sql` template in the repository.
   - If you got one, return a `BridgeJob`: the `prompt` is the text of your message just before that reply, the
     `sessionId` is the thread's `claudeSessionId`. If not, return **204** (no content).
2. **`POST /bridge/messages/:id/progress`** with `BridgeProgress`: overwrite the reply's `text` (the bridge
   always sends the full text so far, which is simpler than appending pieces), bump `updatedAt`, and if a
   `sessionId` is given and the thread has none, save it on the thread.
3. **`POST /bridge/messages/:id/done`** with `BridgeDone`: final text, `status: done`, save the session id.
4. **`POST /bridge/messages/:id/fail`** with `BridgeFailure`: `status: failed`, store `error`.
5. Progress, done and fail only act on a reply that's `running`; otherwise 409. That stops a late message from an
   old run from overwriting a newer state.
6. The router is getting long: split it into `router/user.ts` and `router/bridge.ts` behind `router/index.ts`,
   and the service similarly, as `AGENTS.md` asks.

About cost: `apps/api/vercel.json` already allows functions to run 300 s, so a 20 s wait fits. One claim every
~20 s is about 130,000 calls a month, well inside Vercel's free allowance, and waiting uses almost no CPU.

### What to learn here

Long-polling on the server, claiming work with `FOR UPDATE SKIP LOCKED`, heartbeats, and cleaning up after a crash.

### Check

curl plays both sides:

1. Send a message (part 4).
2. `curl -X POST … /api/assistant/bridge/claim`: you get the job back.
3. Post `progress` twice with growing text, then `done`.
4. `GET /api/assistant/chat`: the reply is `done` with your text, and `bridge.online` is true (for 30 s).
5. Call `claim` with nothing pending: it waits ~20 s and returns 204.

---

## Part 6 · A bridge that only echoes

### What you're building

A new app, `apps/bridge`, that runs the claim loop and answers every message with "echo: <your message>". No
Claude yet.

### Why

The bridge has two jobs: talking to the API reliably, and running Claude. Doing them one at a time means that when
something goes wrong, you know which half it is. An echo bridge proves the loop, the token, the error handling and
the shutdown, all without waiting for Claude.

### How, step by step

1. **The package.** `apps/bridge/package.json` with `"name": "bridge"`, `"type": "module"`, dependency
   `@repo/shared`, dev dependencies `tsx` and `typescript`, and a `tsconfig.json` like the API's. Add a script
   named **`bridge`** (not `dev`): `pnpm dev` runs every app's `dev` script, and you don't want a bridge starting
   on this machine every time you work on the web.
2. **Settings.** An `apps/bridge/.env` (already ignored by git through `.env`) with:
   - `API_URL`: `http://localhost:4001` for now, the production API later.
   - `RYNES_TOKEN`: the token from part 3.
   - `REPO_PATH`: the folder Claude works in (unused until part 7).
   Read them once at start and stop with a clear message if one is missing. Node can load the file itself
   (`node --env-file`), and `tsx` supports the same flag.
3. **`src/api.ts`**: four small functions, `claim()`, `progress(id, body)`, `done(id, body)`, `fail(id, body)`.
   Each sends the token, and `claim()` parses the answer with `BridgeJob` (or returns null on 204). Parsing with the
   contract means that if the API and the bridge ever disagree, you get a clear error instead of `undefined`
   somewhere deep inside.
4. **`src/loop.ts`**: the heart:
   ```
   while not stopping:
     try:
       job = await claim()            // waits up to ~20 s inside the API
       if job: await handle(job)      // for now: done(job.messageId, { text: "echo: " + job.prompt, … })
       backoff = 2 s
     catch (network or server error):
       log it, wait backoff, double it (max 60 s)
   ```
   The **backoff** matters: if the API is down or Legion's Wi-Fi drops, the bridge waits longer and longer instead
   of hammering the server, and recovers by itself when things come back.
5. **`src/index.ts`**: read the settings, start the loop, and on Ctrl+C (SIGINT) set "stopping" so the loop ends
   after the current job instead of in the middle of it.
6. **Logs.** One line per event ("claimed …", "done …", "API unreachable, retrying in 8 s"). You'll be glad of
   them on Legion.

### What to learn here

A small long-running Node service: settings from env, a loop with backoff, typed HTTP calls, clean shutdown.

### Check

Run the API (`pnpm dev`) and the bridge (`pnpm --filter bridge bridge`). Send a message with curl; within a second
the chat shows "echo: …" as `done`. Stop the API: the bridge logs retries with growing waits. Start it again: the
bridge carries on by itself.

---

## Part 7 · A bridge that runs Claude

### What you're building

`src/run-claude.ts`, which replaces the echo with a real `claude -p` run, streaming its text into the reply.

### Why

This is where the bridge becomes useful. Running Claude as a child process, rather than through a library, is
what uses your subscription: it's exactly what you tested by hand in part 0, done by code.

### How, step by step

1. **Start the process** with Node's `spawn`:
   - command `claude`; arguments `-p`, `--output-format stream-json`, `--verbose`,
     `--allowedTools "Read,Grep,Glob"`, and `--resume <sessionId>` when the job has one;
   - `cwd: REPO_PATH`, so Claude works in the repo and reads `AGENTS.md`.
   - If `where claude` showed `claude.cmd`, spawning needs `shell: true` (or the `cross-spawn` package) on Windows.
2. **Send the prompt on stdin**, then close stdin. Passing it as an argument would break on quotes and newlines
   in Windows command lines; stdin takes any text as it is.
3. **Add the house rules** with `--append-system-prompt`, for example: "You are the rynes assistant. David is
   asking from his phone, so keep answers short and plain. You can read the repo but not change it." This adds to
   Claude Code's own instructions instead of replacing them.
4. **Read stdout line by line** (Node's `readline` on `child.stdout`) and `JSON.parse` each line:
   - `system` / `init`: remember `session_id`.
   - `assistant`: add the `text` items to the reply so far.
   - `result`: the final text, and `is_error`.
   Lines that don't parse or types you don't know: ignore them. The format can gain new event types.
5. **Report progress, but not too often.** Every new piece of text would be dozens of API calls a second. Send
   `progress` with the full text **at most once a second**, plus once at the end.
6. **Finish.**
   - `result` with `is_error: false` and exit code 0 → `done` with the text and the session id.
   - Otherwise → `fail` with a short reason (the result's message, or the last stderr line).
   - A timer: after 10 minutes, kill the process and `fail` with "That took too long."
7. **Lost sessions.** If `--resume` fails because the session doesn't exist anymore (Legion was reinstalled,
   files cleaned), run once more without it. The answer then lacks the earlier context, but you get an answer.
8. In `loop.ts`, call `runClaude(job)` instead of the echo.

### What to learn here

Spawning a CLI from Node (on Windows!), reading a JSON-lines stream, throttling updates, timeouts and recovery.

### Check

On this machine first, with the API local and your own `claude` login: send "Which modules does rynes have?" with
curl. Read the chat a few times while it works: the reply grows, then ends `done`. Send a follow-up ("And which
one is the newest?"): it knows what "one" means, so `--resume` works.

---

## Part 8 · The chat page

### What you're building

The assistant module in the web app: `apps/web/src/modules/assistant/` and the route `app/(app)/assistant/`.

### Why

Everything works already; now you get to use it from your phone. The page follows the same patterns as every
other module, so it also teaches how a module is put together in this app.

### How, step by step

1. **`module.ts`**: name "Assistant", href `/assistant`, icon `Sparkles` (lucide), a one-line summary, and
   `adminOnly: true`. With that one flag, the menu hides it from others and `src/proxy.ts` turns them away from
   the page. Add it to `modules/registry.ts`.
2. **`api.ts`** (server only): `getChat()` calls `apiFetch("/api/assistant/chat")` and parses it with `Chat`.
3. **`actions.ts`**: server actions `sendMessage(values)` and `startOver()`. Each one first checks
   `requireAdmin()` (a server action is a public endpoint; it must check the session itself), then
   `SendMessageInput.safeParse`, then calls the API. Return `{ error }` on failure so the form can show it.
4. **`page.tsx`** fetches the chat and renders it; **`loading.tsx`** shows a skeleton in the shape of the chat.
   The route files `app/(app)/assistant/page.tsx` and `loading.tsx` only re-export them.
5. **`components/chat/`**, one job per file:
   - `chat.tsx`: the main card: the status line, the messages, the composer.
   - `message-bubble.tsx`: one message. Yours on the right, Claude's on the left; text with `whitespace-pre-wrap`
     (markdown can come later). A running reply shows a spinner; a failed one shows its error and "Try again".
   - `composer.tsx`: react-hook-form with `zodResolver(SendMessageInput)`, a textarea and a Send button. Pending
     comes from `useTransition`. Disabled while a reply is on its way. A failed send goes to
     `form.setError("root", …)` and keeps your text.
   - `bridge-status.tsx`: "Legion is online" with a dot, or a banner "Legion is offline. Your message waits until
     it's back."
   - `use-refresh-while-working.ts`: a hook that calls `router.refresh()` every 1.5 s while the last message is
     `pending` or `running`, and stops when it's not. `router.refresh()` re-renders the server page with fresh data
     while the current content stays on screen, which is exactly the "refreshing" state `AGENTS.md` asks for.
   - `chat-skeleton.tsx` and `chat.stories.tsx`.
6. **Every state** the page can reach, each with a story (`Assistant/Chat`): empty ("Ask me anything about
   rynes"), pending ("Waiting for Legion…"), running (text growing, spinner), done, failed, offline, and the
   composer's invalid, pending and failed states (with `play` functions).

### What to learn here

How a module is assembled here, server actions with react-hook-form, and refreshing a server page while work runs.

### Check

`pnpm dev` plus the bridge: the whole round trip in the browser. `pnpm --filter storybook build` passes and the
a11y panel is clean. `pnpm lint` passes (watch the 100-line limit: split files as you go).

---

## Part 9 · The chat bubble

### What you're building

A round button in the bottom-right corner of every page, visible only to you, that opens `/assistant`.

### Why

The menu entry from part 8 already works, but the point is to have Claude one tap away from anywhere in the app.
It's a separate part because it touches the shared layout, which has a rule of its own: the layout must stay
static (fast, cached), so reading who you are has to happen inside a `<Suspense>` boundary.

### How, step by step

1. A small component, e.g. `modules/assistant/components/chat-bubble.tsx`, plus a tiny server component that reads
   the user with `getCurrentUser()` and renders the bubble only for admins.
2. Place it in `app/(app)/layout.tsx` inside `<Suspense fallback={null}>`: until the session is read, nothing
   shows, and the rest of the page isn't held up.
3. Hide it on `/assistant` itself (a small client check with `usePathname`).
4. Position it `fixed` at the bottom right, adding the phone's safe-area inset
   (`env(safe-area-inset-bottom)`) so it doesn't sit under the home bar. A 44px tap target, the module's icon, an
   `aria-label` ("Open the assistant").
5. A story under `Assistant/…`.

### What to learn here

Adding to a static, shared layout without making it slow; safe areas on phones.

### Check

You see the bubble on every page except the chat; a member or guest doesn't; the page doesn't jump when it appears.

---

## Part 10 · Ship it

### What you're building

The real thing: production web and API, and the bridge running on Legion by itself.

### Why

Until now everything ran on this machine. Now the API is the one on Vercel, the bridge runs on Legion, and it has
to start on its own after a restart, or the chat would be offline whenever you forget.

### How, step by step

1. **Deploy.** Open a PR from `feature/assistant`, merge it, and Vercel deploys the API and the web. The tables
   already exist (part 2 ran against production Neon).
2. **The token for production.** Run `token:create` with production's `JWT_SECRET` (the same secret both apps
   use in production) to get a token the production API accepts.
3. **Configure the bridge on Legion.** Pull the repo, `pnpm install`, and write `apps/bridge/.env`: `API_URL` =
   the production API's address, `RYNES_TOKEN` = the token, `REPO_PATH` = the Legion clone.
4. **Start on its own.** In Windows Task Scheduler, create a task "At log on" that runs `pnpm --filter bridge
   bridge` in the repo folder (or use pm2). Log off and on once to see it start.
5. **Keep Legion awake** while it's plugged in (power settings: never sleep). If it sleeps, the chat will say
   it's offline.

### Check (= step 1 done)

On your phone, ask "What modules does rynes have?" and get the answer. Then stop the bridge: within about 30 s the
chat says Legion is offline. Send a message anyway, start the bridge again, and the message gets answered.

---

## Later

- [Step 2 · One read tool](step-2-guide.md): the rynes MCP server with `fitness_list_workouts`.
- [Step 3 · More reads and a write](step-3-guide.md): exercises and templates, and `fitness_create_template`
  behind a Save / Cancel approval card.

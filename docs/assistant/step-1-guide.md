# Assistant · Step 1: chat with Claude through Legion

The goal: on your phone you open the rynes assistant, write a message, and Claude Code, running on Legion with
your Claude subscription, answers in the chat. No rynes tools yet: Claude can only read the repo.

**Done when** you ask a question on your phone and get Claude's answer, and the chat says when Legion is offline.

Diagram: [Rynes assistant flow, page "Step 1 · Chat"](https://claude.ai/artifact/NxRi7UduyMtLG6qbPjmRSp)

## How to use this guide

Work through the parts in order. Each part is small, ends with a **Check** you can run, and builds on the one
before. For each part, tell Claude one of:

- **"Guide me through part N"**: Claude explains the idea and the plan, you write the code, Claude reviews it.
- **"Do part N"**: Claude writes it and walks you through what it did and why.

Mixing is fine (guide me through 2, do 3). Tick the box when a part's check passes.

| # | Part | Where | Done |
|---|------|-------|------|
| 0 | Legion ready: Claude CLI on your subscription | Legion | [ ] |
| 1 | The contract | `packages/shared` | [ ] |
| 2 | Tables and migration | `apps/api` | [ ] |
| 3 | A token for scripts and the bridge | `apps/api` | [ ] |
| 4 | API for you: read the chat, send a message | `apps/api` | [ ] |
| 5 | API for the bridge: claim, progress, done | `apps/api` | [ ] |
| 6 | Bridge that echoes | `apps/bridge` | [ ] |
| 7 | Bridge that runs Claude | `apps/bridge` | [ ] |
| 8 | The chat page | `apps/web` | [ ] |
| 9 | The chat bubble | `apps/web` | [ ] |
| 10 | Ship it and run the bridge on Legion | Vercel, Legion | [ ] |

Parts 1 to 7 can be checked with `curl` alone, before any UI exists.

## The shape of it

```
phone ─► web /assistant ─► API /api/assistant ─► Neon (assistant_threads, assistant_messages, assistant_bridge)
                                ▲
                    long-poll   │  claim job, progress, done
                                │
                     Legion: apps/bridge ─► claude -p (cwd = rynes repo, your subscription)
```

A message's life (the assistant's reply is a row that starts empty):

```
you send  ─► user message (done) + assistant message (pending)
bridge    ─► claims it: pending ─► running, streams text into it
claude    ─► finishes: running ─► done            or fails: running ─► failed
```

Decisions already made:

- Module id `assistant` everywhere: folders, `/api/assistant`, `@repo/shared/assistant`, tables `assistant_*`.
- Admin only (your subscription, your machine). Web: `adminOnly: true` in `module.ts`. API: `requireRole("admin")`.
- Legion only connects out. Vercel functions can't hold a socket, so the bridge **long-polls**: it asks for work,
  the API waits up to ~20 s for a pending message, answers, and the bridge asks again.
- The bridge signs its requests with a long-lived JWT for your admin user (part 3).
- Claude keeps the conversation itself: the bridge sends only the new message plus `--resume <sessionId>`.
- Step 1 tools: `Read`, `Grep`, `Glob` only. Claude can look, not touch.

---

## Part 0 · Legion ready

**Goal:** Legion can run Claude Code headless on your subscription, in a copy of the repo.

**You learn:** Claude Code's print mode (`-p`) and its stream-json output, which the bridge will read.

**Do (on Legion):**

1. Node + pnpm (fnm, as on this machine), clone the repo, `pnpm install`.
2. Install Claude Code, run `claude` once in the repo, `/login` with your Claude account (subscription, not an
   API key). Make sure `ANTHROPIC_API_KEY` is **not** set, or it would bill the API instead.
3. Try print mode:
   ```
   claude -p "In one sentence, what is this repo?" --output-format stream-json --verbose --allowedTools "Read,Grep,Glob"
   ```
4. Look at the JSON lines: a `system`/`init` event with `session_id`, `assistant` events with the text, a final
   `result` event. Then continue the conversation with `--resume <session_id>` and "What did you just say?".

**Check:** the second call remembers the first. Note where `claude` lives (`where claude`): `claude.exe` (native
installer) or `claude.cmd` (npm). It matters for spawning it in part 7.

---

## Part 1 · The contract

**Goal:** `packages/shared/src/assistant.ts`, the zod schemas both apps share.

**You learn:** contract-first design; how one schema validates the form, the server action and the API.

**Do:**

- `MessageStatus`: `"pending" | "running" | "done" | "failed"`; `MessageRole`: `"user" | "assistant"`.
- `Message`: `{ id, role, text, status, error: string | null, createdAt }`.
- `Chat`: `{ threadId, messages: Message[], bridge: { online: boolean, lastSeenAt: string | null } }`. One
  response for the page: the messages and whether Legion is there.
- `SendMessageInput`: `{ text }`, trimmed, 1 to 4000 characters, with short plain messages.
- Bridge payloads: `BridgeJob` `{ messageId, threadId, sessionId: string | null, prompt }`,
  `BridgeProgress` `{ text, sessionId? }`, `BridgeDone` `{ text, sessionId }`, `BridgeFailure` `{ error }`.

**Check:** `pnpm --filter @repo/shared typecheck`. It's importable as `@repo/shared/assistant` (the package
exports `./*`, so nothing to register).

---

## Part 2 · Tables and migration

**Goal:** `apps/api/src/modules/assistant/schema.ts` and a reviewed migration.

**You learn:** Drizzle tables, enums, the generate → review SQL → migrate loop.

**Do:**

- `assistant_threads`: `id` uuid, `userId` → `users.id` (cascade), `claudeSessionId` text null, `createdAt`.
- `assistant_messages`: `id`, `threadId` → threads (cascade), `role` enum, `text` (default `""`), `status` enum,
  `error` text null, `createdAt`, `updatedAt`. Index on `(status, createdAt)`: the claim query looks there.
- `assistant_bridge`: one row, `id` text primary key (`"legion"`), `lastSeenAt`.
- `pnpm --filter api db:generate`, read the SQL in `apps/api/drizzle/`, then `pnpm --filter api db:migrate`.

**Check:** the three tables exist in Neon (Neon console or `psql`). Remember `.env.local` points at production
Neon (see memory notes): only additive changes here, which these are.

---

## Part 3 · A token

**Goal:** `pnpm --filter api token:create --email you@… --days 365` prints a JWT for that user.

**You learn:** how the app's sign-in tokens work (`@repo/shared/auth-token`) and why the API still checks the user
on each request (deleting the user kills the token).

**Do:** a small CLI next to `core/users/create-user.cli.ts`: look the user up by email, `signToken` with a long
expiry, print it. Add the script to `apps/api/package.json`.

**Check:** `curl -H "Authorization: Bearer $TOKEN" localhost:4001/api/family/...` (any existing GET) answers 200.

---

## Part 4 · API for you

**Goal:** the routes the web calls, in `apps/api/src/modules/assistant/` (`router.ts`, `service.ts`,
`repository.ts` + `drizzle-repository.ts`), mounted via `modules/registry.ts`.

**You learn:** this repo's router → service → repository layering, `requireRole`, per-user data.

**Do (all `requireRole("admin")`, all scoped to the signed-in user):**

- `GET /api/assistant/chat`: your latest thread (created if none) with its messages, plus `bridge.online`
  (`lastSeenAt` under 30 s ago). Returns `Chat`.
- `POST /api/assistant/messages` `{ text }`: in one transaction, insert your message (`done`) and an empty
  assistant message (`pending`). Refuse with 409 while the thread already has one `pending`/`running`.
- `POST /api/assistant/threads`: start over: a new thread, so the next message starts a fresh Claude session.

**Check:** with curl, send a message and read the chat: two messages, the second `pending`, `online: false`.

---

## Part 5 · API for the bridge

**Goal:** `/api/assistant/bridge/*`, the routes Legion calls. Same token, also admin only.

**You learn:** long-polling, claiming work safely with `FOR UPDATE SKIP LOCKED`, recovering from a crash.

**Do:**

- `POST /bridge/claim`: stamp `assistant_bridge.lastSeenAt`, then up to ~20 s: try to claim, wait 1 s, try again.
  Claim = one SQL statement that flips the oldest `pending` assistant message to `running` and returns it:
  ```sql
  update assistant_messages set status = 'running', updated_at = now()
  where id = (select id from assistant_messages where status = 'pending'
              order by created_at limit 1 for update skip locked)
  returning *;
  ```
  Return `BridgeJob` (the prompt is the user message just before it; the session id comes from the thread), or
  `204` when the wait ran out.
- `POST /bridge/messages/:id/progress` `BridgeProgress`: update `text`; save `sessionId` on the thread if new.
- `POST /bridge/messages/:id/done` `BridgeDone`, `POST /bridge/messages/:id/fail` `BridgeFailure`.
- Stale work: on each claim, mark `running` messages older than 10 minutes `failed` ("Legion stopped
  answering"). That covers Legion crashing mid-reply.

`apps/api/vercel.json` already allows 300 s per function, so a 20 s wait fits. One claim every ~20 s is about
130k calls a month, well inside Vercel's free allowance; the wait mostly costs nothing.

**Check:** curl alone plays both sides: send a message (part 4), `claim` it, post `progress` twice, `done`, read
the chat. `bridge.online` is now true for 30 s.

---

## Part 6 · Bridge that echoes

**Goal:** a new workspace app `apps/bridge` that runs the claim loop and answers "echo: <your message>".

**You learn:** a small long-running Node service: env, a loop with backoff, clean shutdown on Ctrl+C.

**Do:**

- `apps/bridge/package.json` (`"name": "bridge"`, depends on `@repo/shared`, runs with `tsx`). Name the script
  `bridge`, not `dev`, so `pnpm dev` on this machine doesn't start it.
- `.env` (gitignored): `API_URL`, `RYNES_TOKEN`, `REPO_PATH`.
- `src/api.ts`: typed `claim()`, `progress()`, `done()`, `fail()` that parse responses with the contract.
- `src/loop.ts`: claim → handle → repeat. On network errors wait 2, 4, 8… up to 60 s. One job at a time.
- `src/index.ts`: load env, start the loop, stop between jobs on SIGINT.

**Check:** run the API locally and `pnpm --filter bridge bridge`; send a message with curl; the chat shows
"echo: …", status `done`.

---

## Part 7 · Bridge that runs Claude

**Goal:** replace the echo with `claude -p`.

**You learn:** spawning a CLI from Node on Windows, parsing a JSON-lines stream, throttling updates.

**Do:** `src/run-claude.ts`:

- Spawn `claude` with `-p --output-format stream-json --verbose --allowedTools "Read,Grep,Glob"`, plus
  `--resume <sessionId>` when the thread has one, `cwd: REPO_PATH`. Send the prompt on **stdin**, not as an
  argument: no quoting trouble with quotes or newlines on Windows.
- Read stdout line by line: `system`/`init` gives `session_id`; `assistant` events add text; `result` gives the
  final text and `is_error`.
- Send `progress` at most once a second while text grows; `done` at the end; `fail` on a non-zero exit, an
  `is_error` result, or a 10-minute timeout (then kill the process).
- If `--resume` fails because the session is gone, retry once without it.
- `--append-system-prompt`: "You're the rynes assistant, answering David on his phone. Keep answers short.
  You can read the repo but not change it."

**Check:** on this machine first, with the API local: send "Which modules does rynes have?" with curl; the reply
grows in the chat while you re-read it, ends `done`; a follow-up remembers the first answer.

---

## Part 8 · The chat page

**Goal:** `apps/web/src/modules/assistant/` and the route `app/(app)/assistant/`.

**You learn:** this app's module pattern, a server action with react-hook-form, refreshing while work runs.

**Do:**

- `module.ts`: "Assistant", `/assistant`, icon `Sparkles`, `adminOnly: true`; one entry in `modules/registry.ts`.
- `api.ts`: `getChat()` via `apiFetch`. `actions.ts`: `sendMessage(values)` and `startOver()`, each checks
  `requireAdmin`, `safeParse`s, calls the API.
- `page.tsx` + `loading.tsx`, re-exported from `app/(app)/assistant/page.tsx` and `loading.tsx`.
- `components/chat/`: `chat.tsx`, `message-bubble.tsx`, `composer.tsx` (react-hook-form + `SendMessageInput`),
  `bridge-status.tsx`, `use-refresh-while-working.ts` (`router.refresh()` every 1.5 s while the last message is
  `pending` or `running`), `chat-skeleton.tsx`, `chat.stories.tsx`.
- States: empty ("Ask me anything about rynes"), pending ("Waiting for Legion…"), running (text growing,
  spinner), done, failed (inline error + "Try again"), offline (banner: "Legion is offline. Your message waits
  until it's back."). The composer is disabled while a reply is on its way.

**Check:** `pnpm dev` + bridge running: the whole round trip in the browser; `pnpm --filter storybook build`
passes, a11y panel clean; `pnpm lint` (max-lines!).

---

## Part 9 · The chat bubble

**Goal:** a floating button bottom right, admins only, that opens `/assistant`.

**You learn:** adding to the static shell without making it dynamic (session read inside `<Suspense>`).

**Do:** a small component in the `(app)` layout, reading the user inside `<Suspense fallback={null}>`, hidden on
`/assistant` itself, respecting the safe-area inset. Story under `App/…`.

**Check:** visible for you on every page, not for a member or guest; no layout shift on load.

---

## Part 10 · Ship it

**Goal:** the real thing on your phone.

**Do:**

1. PR, merge, Vercel deploys API and web. The migration already ran on Neon in part 2.
2. On Legion: `apps/bridge/.env` with `API_URL` = production API, `RYNES_TOKEN` from part 3 (run against
   production), `REPO_PATH` = the Legion clone.
3. Start it at logon: Task Scheduler → "At log on" → `pnpm --filter bridge bridge` in the repo folder (or pm2).
4. Keep Legion awake while plugged in (power settings), or the chat will say it's offline.

**Check (= step 1 done):** on your phone, ask "What modules does rynes have?" and get the answer. Turn the bridge
off: within 30 s the chat says Legion is offline, and a message sent then is answered once it's back.

---

## Later (step 2 and 3)

- [Step 2 · One read tool](step-2-guide.md): the rynes MCP server with `fitness_list_workouts`.
- [Step 3 · More reads and a write](step-3-guide.md): exercises and templates, and `fitness_create_template`
  behind a Save / Cancel approval card.

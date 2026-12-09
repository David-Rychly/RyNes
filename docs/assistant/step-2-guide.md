# Assistant · Step 2: one read tool

## What we're building and why

After step 1, Claude can chat with you and read the rynes **code**, but it knows nothing about your **data**. Ask
"What did I train this week?" and the best it can do is explain where workouts are stored.

In this step Claude gets its first **tool** for your data: `fitness_list_workouts`. When you ask about your
training, Claude calls the tool, the tool asks the rynes API for your workouts (as you, with your token), and
Claude answers from the real list.

Why a tool, and not "let Claude query the database"?

- **The API already knows the rules.** It checks who you are, what you may see, and how data is shaped. A tool
  that calls the API inherits all of that for free. A tool that ran SQL would bypass it, and one wrong query could
  read or break anything.
- **Small, named abilities are easy to trust.** You can read one tool's code and know exactly what Claude can do
  with it. "Run any SQL" can't be reviewed that way.
- **Tools are reusable.** The same tool works from the bridge, from Claude Code on your desk, or from T3 Code.

The standard way to give Claude Code tools is an **MCP server** (Model Context Protocol). That's what we build.

**Done when** you ask "What did I train this week?" on your phone and the answer lists your real workouts.

Needs step 1 finished. Diagram: [Rynes assistant flow, page "Step 2 · Read tool"](https://claude.ai/artifact/NxRi7UduyMtLG6qbPjmRSp)

## How to use this guide

Same as step 1: for each part say **"guide me through part N"** (you write, Claude explains and reviews) or **"do
part N"** (Claude writes and explains). Tick the box when its check passes.

| # | Part | Where | Done |
|---|------|-------|------|
| 0 | MCP in plain words | reading + Legion | [ ] |
| 1 | An MCP server with a `ping` tool | `apps/bridge/src/mcp` | [ ] |
| 2 | The API client the tools share | `apps/bridge/src` | [ ] |
| 3 | `fitness_list_workouts` | `apps/bridge/src/mcp/tools` | [ ] |
| 4 | Plug it into the bridge's `claude -p` | `apps/bridge` | [ ] |
| 5 | Show tool use in the chat (optional) | API + web | [ ] |
| 6 | Ship it | Legion | [ ] |

## The big picture

Only Legion changes in this step (unless you do the optional part 5). The phone, the API and the bridge loop stay
as they are. What's new is a second small program on Legion that Claude starts by itself:

```
bridge ─► claude -p ──stdin/stdout──► rynes MCP server ──HTTPS + your token──► rynes API /api/fitness/workouts
                       (Claude starts it                                             │
                        as a child process)                                          ▼
                                                                                   Neon
```

### Decisions already made

- **Changed (2026-12-09):** the MCP server now lives in its own app, `apps/mcp`, built first for job search
  (`docs/job-search-mcp/guide.md`). If that's done, skip parts 1 and 2 here: add `fitness_list_workouts` to
  `apps/mcp/src/tools` and have the bridge start `apps/mcp`. The original plan below said:
- The MCP server lives in `apps/bridge/src/mcp/`, next to the bridge that uses it, and shares its settings
  (`API_URL`, `RYNES_TOKEN`).
- Transport is **stdio**: Claude starts the server as a child process and they talk over its stdin and stdout.
  Nothing listens on a network port, so there's nothing new to secure.
- Tools call the **API**, never the database.
- Every API answer is parsed with the `@repo/shared/fitness` schemas, so if the API changes shape, the tool fails
  with a clear message instead of handing Claude garbage.
- Tool names follow `<module>_<verb>_<thing>`: `fitness_list_workouts`. Inside Claude Code it's called
  `mcp__rynes__fitness_list_workouts` (`mcp__<server>__<tool>`).
- Tools return **compact text**: just what Claude needs to answer. Less text means faster, cheaper and better
  answers.

---

## Part 0 · MCP in plain words

### What you're building

Nothing yet: understanding.

### Why

MCP has a few moving parts with unfamiliar names. Ten minutes of reading now saves an hour of confusion in part 4.

### How

The idea in four sentences:

1. An **MCP server** is a program that says "I offer these tools", and for each tool gives a **name**, a
   **description** (for the model to read) and an **input schema** (which arguments it takes).
2. An **MCP client** (here: Claude Code) starts the server, asks for its list of tools, and shows them to the
   model.
3. When the model decides to use a tool, the client sends the server "call `fitness_list_workouts` with these
   arguments", and the server sends back the result as text.
4. The model reads the result and continues its answer.

How Claude Code finds servers in print mode:

- `--mcp-config <file>` points at a JSON file listing servers: for each, the command that starts it.
- `--strict-mcp-config` means "only these servers", so Claude on Legion doesn't also load servers you configured
  for yourself.
- `--allowedTools mcp__rynes__fitness_list_workouts` lets Claude call it without asking. In print mode there's
  nobody to ask, so a tool that isn't allowed is refused.

To see it work, read the "build a server" quickstart of the MCP TypeScript SDK, or ask Claude to explain any part.

### Check

You can explain, in two sentences, what happens between `claude -p` and a tool call.

---

## Part 1 · An MCP server with a `ping` tool

### What you're building

`apps/bridge/src/mcp/server.ts`: a working MCP server named `rynes` with one silly tool, `ping`, that returns
"pong".

### Why

A server that does nothing useful is the fastest way to get all the MCP wiring right: the SDK, the stdio
transport, the way tools are registered, and how to test a server without Claude. When `ping` works, adding real
tools is just more of the same.

### How, step by step

1. **Add the SDK** to `apps/bridge`: `@modelcontextprotocol/sdk`, with an exact version (the repo pins versions).
   It uses zod for input schemas; check that the version you pick works with zod 4, which this repo uses.
2. **The server.** In `src/mcp/server.ts`: create an `McpServer` with a name (`rynes`) and a version, register
   the tools, and connect a `StdioServerTransport`. That's about 15 lines.
3. **One file per tool.** Put `ping` in `src/mcp/tools/ping.ts` as a function that registers itself on the server
   (name, description, empty input schema, a handler that returns `{ content: [{ type: "text", text: "pong" }] }`).
   `server.ts` imports and registers each tool. Later tools follow the same pattern.
4. **Never write to stdout.** stdout *is* the conversation with Claude. A stray `console.log` would be read as a
   broken message and the connection would fail. Log with `console.error` (stderr) only.
5. **A script** in `apps/bridge/package.json`, `mcp`, that runs `server.ts` with `tsx` and the bridge's `.env`.

### What to learn here

The MCP TypeScript SDK: `McpServer`, `registerTool`, the stdio transport, tool results.

### Check

The MCP Inspector is a small web page that acts as an MCP client, for testing:

```
npx @modelcontextprotocol/inspector pnpm --filter bridge mcp
```

It opens in your browser. "List tools" shows `ping`; calling it returns "pong".

---

## Part 2 · The API client the tools share

### What you're building

`src/http.ts`: a small helper to call the rynes API with your token and check the answer against a schema. The
bridge's `api.ts` from step 1 and every tool will use it.

### Why

Every tool will do the same three things: call the API with the token, check the status, parse the answer. Writing
it once keeps each tool tiny. More importantly, it's the place where failures become **messages Claude can act
on**. If a tool just crashed, Claude would only know "something failed". If it says "The rynes token is no longer
valid", Claude can tell you exactly that.

### How, step by step

1. `getJson(path, schema)` and `postJson(path, body, schema)`: build the URL from `API_URL`, send
   `Authorization: Bearer RYNES_TOKEN`, and `schema.parse` the JSON answer.
2. Turn failures into a small error type with a plain sentence:
   - network error → "Can't reach the rynes API."
   - 401 → "The rynes token is no longer valid."
   - 403 → "Your account can't do that."
   - 400 → the API's own message (it already sends `{ error }`).
   - a schema mismatch → "The rynes API answered in an unexpected shape."
3. Move the bridge's step-1 `api.ts` onto this helper, so there's one way to call the API.
4. **Where the token comes from.** The MCP server is started by Claude, not by you, so it gets Claude's
   environment. The bridge starts Claude with its own environment (which includes `RYNES_TOKEN`), so the token
   should arrive. You'll confirm it in part 4. Either way, the token never goes into a file in the repo.

### What to learn here

Error design: turning technical failures into sentences a model, and then a person, can act on.

### Check

A throwaway script calls `getJson("/api/fitness/workouts", WorkoutPage)` and prints your workouts. Change the
token to nonsense: it prints "The rynes token is no longer valid." Delete the script afterwards.

---

## Part 3 · `fitness_list_workouts`

### What you're building

The first real tool, `src/mcp/tools/fitness-list-workouts.ts`.

### Why

This is the whole point of the step. Two things decide whether Claude uses a tool well: its **description**
(Claude reads it to decide when to call it) and its **output** (Claude reads it to answer). Both are written for a
model, not for a screen, and they're worth getting right.

### How, step by step

1. **Input**: `{ since?: string }`, a date like `2026-12-01`. If missing, the last 14 days. Describe it in the
   schema ("Only workouts on or after this day, YYYY-MM-DD. Default: the last 14 days.").
2. **Fetching**: `GET /api/fitness/workouts` returns one page of your workouts, newest first, with a `next`
   value for the page before (`?before=…`). Keep fetching pages until you're past `since`, with a hard stop at,
   say, 5 pages, so a tool call can't run forever.
3. **Output**: one short block per workout, from what `WorkoutSummary` gives you (name, start and finish time,
   exercise names, working sets, volume, records beaten). For example:
   ```
   Mon 1. 12. 2026, 18:10, 52 min · Push day · 14 working sets · 6 240 kg · 1 record
     Bench press, Overhead press, Dips
   ```
   The duration is `finishedAt − startedAt`; work it out in the tool, so Claude doesn't have to.
   Dates in Prague time and the Czech order (day, month, year), like the rest of the app. No ids, no fields
   Claude doesn't need. If there are none: "No workouts since 1 Dec 2026."
4. **Description**: say what it returns and when to use it: "Lists David's own logged workouts, newest first: day,
   duration, name, exercises, sets and volume. Use it for questions about what he trained, when, and how often."
5. Register it in `server.ts`.

### What to learn here

Writing tool descriptions and outputs for a model; paging an API safely.

### Check

In the Inspector, call it without arguments and with a `since`: the output reads like a short training log.

---

## Part 4 · Plug it into the bridge

### What you're building

The bridge's `claude -p` gets the MCP server and is allowed to use the tool.

### Why

Until now the server only worked in the Inspector. This part connects it to Claude, and it's where the safety
fence from step 1 (`--allowedTools`) grows by exactly one tool.

### How, step by step

1. **`apps/bridge/mcp.json`** (committed, no secrets): one server, `rynes`, with the command that starts it, for
   example `pnpm` with arguments `--filter bridge mcp`, or `tsx` with the path to `server.ts`.
2. **In `run-claude.ts`**, add `--mcp-config <path to mcp.json>` and `--strict-mcp-config`, and extend
   `--allowedTools` with `mcp__rynes__fitness_list_workouts`.
3. **Extend the house rules** (`--append-system-prompt`): "For questions about David's own data, use the rynes
   tools. Don't guess from the code."
4. **Remove `ping`**, or at least don't allow it: every tool Claude sees costs a little attention.
5. **Confirm the token arrives**: if the tool says the token is missing, add it to `mcp.json`'s `env` from the
   bridge at runtime (write a temporary config file outside the repo), never as plain text in the committed file.

### What to learn here

Configuring Claude Code per run, and allow-lists as the safety boundary.

### Check

With the API local and the bridge running, send "What did I train in the last two weeks?" with curl. The reply
lists your real workouts. In the bridge's log you'll see a `tool_use` event and its result.

---

## Part 5 · Show tool use in the chat (optional)

### What you're building

While Claude works, the chat says what it's doing: "Reading your workouts…".

### Why

A tool call can take a few seconds, and a silent spinner feels broken. One line of activity makes the wait feel
intentional. It's optional because the step works without it.

### How, step by step

1. **Contract**: `Message` gets `activity: string | null`; `BridgeProgress` gets `activity?`.
2. **Table**: `assistant_messages.activity` text, null. Generate, review and run the migration (adding a nullable
   column is safe for the running app).
3. **Bridge**: when a stream-json `assistant` event contains a `tool_use`, send progress with a friendly phrase
   from a small map (`mcp__rynes__fitness_list_workouts` → "Reading your workouts…"). Clear it when text arrives
   or the reply is done.
4. **Web**: the running bubble shows `activity` under the spinner. Add the state to the story.
5. **Order of release**: deploy the API with the new column first, then update the bridge. An old bridge simply
   doesn't send `activity`, which is fine.

### What to learn here

Changing a contract and a table while the old bridge keeps working.

### Check

The phrase appears while the tool runs and is gone in the final message. The story shows it.

---

## Part 6 · Ship it

### How

1. If part 5 changed the API or web: migrate, open a PR, merge, let Vercel deploy.
2. On Legion: `git pull`, `pnpm install`, restart the bridge (or log off and on).

### Check (= step 2 done)

On your phone, "What did I train this week?" lists your real workouts. Then, as a test, put a wrong `RYNES_TOKEN`
in Legion's `.env` and restart: the chat answers that the rynes token is no longer valid, instead of failing
without a reason. Put the right one back.

Next: [Step 3 · More reads and a write](step-3-guide.md).

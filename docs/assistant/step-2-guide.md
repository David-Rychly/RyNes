# Assistant · Step 2: one read tool

The goal: Claude gets a rynes MCP server with one tool, `fitness_list_workouts`. The tool calls the rynes API as
you, so Claude can answer with your real data instead of only reading code.

**Done when** you ask "What did I train this week?" on your phone and the answer lists your real workouts.

Needs step 1 finished. Diagram: [Rynes assistant flow, page "Step 2 · Read tool"](https://claude.ai/artifact/NxRi7UduyMtLG6qbPjmRSp)

## How to use this guide

Same as step 1: for each part say **"guide me through part N"** (you write, Claude explains and reviews) or **"do
part N"** (Claude writes and explains). Tick the box when its check passes.

| # | Part | Where | Done |
|---|------|-------|------|
| 0 | MCP in five minutes | reading + Legion | [ ] |
| 1 | MCP server skeleton with a `ping` tool | `apps/bridge/src/mcp` | [ ] |
| 2 | The API client the tools share | `apps/bridge/src/mcp` | [ ] |
| 3 | `fitness_list_workouts` | `apps/bridge/src/mcp/tools` | [ ] |
| 4 | Plug it into the bridge's `claude -p` | `apps/bridge` | [ ] |
| 5 | Show tool use in the chat (optional) | API + web | [ ] |
| 6 | Ship it | Legion | [ ] |

## The shape of it

```
claude -p ──stdio──► rynes MCP server (a child process Claude starts) ──HTTPS + token──► /api/fitness/workouts
```

Decisions already made:

- The MCP server lives in `apps/bridge/src/mcp/`, next to the bridge that uses it. Transport: **stdio**: Claude
  starts it as a child process and talks over stdin/stdout. Nothing listens on a port.
- Tools call the **API**, never the database: the API's checks and roles keep applying, and the tool sees exactly
  what you'd see in the app.
- Every response is parsed with the `@repo/shared/fitness` schemas, so a contract change breaks loudly.
- Tool names: `<module>_<verb>_<thing>` (`fitness_list_workouts`). Claude sees them as
  `mcp__rynes__fitness_list_workouts`.
- Tools return compact text or JSON: only what Claude needs to answer. Fewer tokens, better answers.

---

## Part 0 · MCP in five minutes

**Goal:** know what you're about to build.

**You learn:** what an MCP server is (a process that offers tools with a name, a description and an input
schema), how Claude Code finds servers (`--mcp-config <file>`, `--strict-mcp-config` to use only that file), and
how tools must be allowed (`--allowedTools mcp__<server>__<tool>`) in print mode.

**Do:** on Legion, add any tiny public MCP server with a config file and call it with `claude -p`, or just read
the MCP TypeScript SDK's "server quickstart". Ask Claude to explain anything unclear.

**Check:** you can say in two sentences what happens between `claude -p` and a tool call.

---

## Part 1 · MCP server skeleton

**Goal:** `apps/bridge/src/mcp/server.ts`, a stdio MCP server named `rynes` with one tool, `ping`, that returns
"pong".

**You learn:** the MCP TypeScript SDK (`@modelcontextprotocol/sdk`): `McpServer`, `registerTool`, the stdio
transport, and why a stdio server must never `console.log` (stdout is the protocol; log to stderr).

**Do:**

- Add `@modelcontextprotocol/sdk` to `apps/bridge` (pin an exact version, check it works with zod 4).
- `src/mcp/server.ts`: create the server, register tools from `src/mcp/tools/`, connect the stdio transport.
- Script `mcp` in `apps/bridge/package.json` that runs it with `tsx`.

**Check:** `npx @modelcontextprotocol/inspector pnpm --filter bridge mcp` lists `ping` and calling it returns
"pong".

---

## Part 2 · The API client the tools share

**Goal:** `src/mcp/rynes-api.ts`: `get(path, schema)` and `post(path, body, schema)` that send
`Authorization: Bearer RYNES_TOKEN` to `API_URL` and parse the answer.

**You learn:** turning HTTP failures into messages a model can act on.

**Do:**

- Read `API_URL` and `RYNES_TOKEN` from the environment. Claude Code starts the MCP server with its own
  environment plus the config's `env`; check in part 4 that the token arrives, and keep it **out** of any file in
  the repo.
- Errors become short, plain tool errors: 401 "The rynes token is no longer valid", 403 "Your account can't do
  that", network error "Can't reach the rynes API". Return them as a tool error result, don't throw, so Claude can
  tell you what went wrong.
- Can the bridge's `src/api.ts` (step 1) and this share a `fetchJson` helper? Probably: put it in `src/http.ts`.

**Check:** a throwaway script calls `get("/api/fitness/workouts", WorkoutPage)` and prints your workouts.

---

## Part 3 · `fitness_list_workouts`

**Goal:** the first real tool, in `src/mcp/tools/fitness-list-workouts.ts`.

**You learn:** writing a tool description a model uses well, and shaping output for a model rather than a screen.

**Do:**

- Input: `{ since?: string }`, a date (`YYYY-MM-DD`). Default: the last 14 days.
- Call `GET /api/fitness/workouts` (newest first, paged with `?before=`); keep paging until past `since`, with a
  hard stop (say 5 pages).
- Output: one line per workout: date (Prague time), template name, duration, exercises with sets. Whatever
  `WorkoutSummary` has; no ids Claude doesn't need.
- Description, written for Claude: what it returns, in what order, when to use it ("questions about what David
  trained, when, how much").

**Check:** in the inspector, call it with and without `since`; the output reads like a short training log.

---

## Part 4 · Plug it into the bridge

**Goal:** the bridge's `claude -p` can use the tool.

**You learn:** how Claude Code is configured per run, and allow-lists as your safety boundary.

**Do:**

- `apps/bridge/mcp.json` (committed, no secrets): server `rynes`, command `pnpm`, args to run the `mcp` script,
  `cwd` the bridge folder.
- In `run-claude.ts` add `--mcp-config <path> --strict-mcp-config` and extend `--allowedTools` with
  `mcp__rynes__fitness_list_workouts`.
- Extend the system prompt: "For anything about David's own data, use the rynes tools; don't guess from code."
- Remove the `ping` tool, or keep it out of `--allowedTools`.

**Check:** with the API local, send "What did I train in the last two weeks?" with curl; the reply lists real
workouts. In the bridge log (stream-json), you see the `tool_use` and its `tool_result`.

---

## Part 5 · Show tool use in the chat (optional)

**Goal:** while Claude works, the chat says what it's doing: "Reading your workouts…".

**You learn:** extending a contract and a table without breaking the running bridge.

**Do:**

- Contract: `Message` gets `activity: string | null`; `BridgeProgress` gets `activity?`.
- Table: `assistant_messages.activity` text null (migration).
- Bridge: on a `tool_use` event, send progress with a friendly name (a small map from tool name to words).
- Web: the running bubble shows `activity` under the spinner; cleared when done.

**Check:** the phrase appears while the tool runs and is gone in the final message. Storybook state updated.

---

## Part 6 · Ship it

**Do:** merge (API and web deploy if part 5 changed them; migrate first), on Legion `git pull`, `pnpm install`,
restart the bridge.

**Check (= step 2 done):** on your phone, "What did I train this week?" gets your real workouts. Then revoke-test:
with a wrong `RYNES_TOKEN` the chat answers "The rynes token is no longer valid", not a crash.

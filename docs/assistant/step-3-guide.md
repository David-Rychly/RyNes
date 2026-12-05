# Assistant · Step 3: more reads and a write, with your OK

The goal: Claude can read your workouts, exercises and templates, and save a new **template** (a workout plan).
Nothing is saved until you tap **Save** on a card in the chat.

**Done when** you ask "Make me a 3-day push/pull/legs plan", see the plan as a card, tap Save, and it shows up in
Fitness. Cancel instead, and nothing is saved.

Needs step 2 finished. Diagram: [Rynes assistant flow, page "Step 3 · Write tool"](https://claude.ai/artifact/NxRi7UduyMtLG6qbPjmRSp)

## How to use this guide

Same as before: **"guide me through part N"** or **"do part N"**, and tick the box when its check passes.

| # | Part | Where | Done |
|---|------|-------|------|
| 0 | How the approval works | reading | [ ] |
| 1 | More read tools | `apps/bridge/src/mcp/tools` | [ ] |
| 2 | `fitness_create_template` | `apps/bridge/src/mcp/tools` | [ ] |
| 3 | Approvals: contract, table, API | `packages/shared`, `apps/api` | [ ] |
| 4 | The `approve` tool Claude asks before writing | `apps/bridge/src/mcp` | [ ] |
| 5 | The plan card with Save and Cancel | `apps/web` | [ ] |
| 6 | A push when Claude waits for you (optional) | API | [ ] |
| 7 | Ship it | Vercel, Legion | [ ] |

## The shape of it

```
① you ask ─► ② bridge runs claude ─► ③ claude reads exercises, templates
④ claude wants fitness_create_template ─► permission prompt ─► rynes `approve` tool ─► API: approval (pending)
⑤ phone shows the card ─► ⑥ you tap Save ─► API: approval (approved) ─► `approve` returns "allow"
⑦ fitness_create_template ─► POST /api/fitness/templates ─► ⑧ Claude: "Saved. Open it: /fitness/templates/<id>"
```

Decisions already made:

- "Add a workout" means a **template** (`TemplateInput` in `@repo/shared/fitness`), saved through the existing
  `POST /api/fitness/templates`, so its zod checks and `familyOnly` apply.
- The approval is enforced by Claude Code, not by a prompt: write tools stay **out of** `--allowedTools`, so
  Claude Code must ask `--permission-prompt-tool mcp__rynes__approve` before each call. A model can't talk its way
  past that.
- Read tools stay in `--allowedTools` and never ask.
- An approval waits up to 10 minutes; no answer counts as Cancel.

---

## Part 0 · How the approval works

**You learn:** Claude Code's permission flow in print mode. For a tool that isn't pre-allowed, Claude Code calls
the permission prompt tool with the tool's name and input, and that tool answers with JSON text:
`{"behavior":"allow","updatedInput":{…}}` or `{"behavior":"deny","message":"…"}`. Check the exact shape in the
Claude Code docs for `--permission-prompt-tool` before part 4.

**Check:** you can explain why "propose first, then save" in the system prompt is weaker than this.

---

## Part 1 · More read tools

**Goal:** what Claude needs to plan well.

**Do:**

- `fitness_list_exercises`: `GET /api/fitness/exercises`. Return id, name, body part, equipment, tracking. The ids
  matter: a template refers to exercises by id. Optional filter by body part.
- `fitness_list_templates`: `GET /api/fitness/templates`, the summaries (name, owner, exercises, set count).
- `fitness_get_template`: `GET /api/fitness/templates/:id`, sets and rest included, to copy or adapt one.
- Add all three to `--allowedTools`. Update the system prompt: "Plan only with exercises from
  fitness_list_exercises."

**Check:** "Which exercises do I have for legs?" and "What's in my Push day?" answer from real data.

---

## Part 2 · `fitness_create_template`

**Goal:** the write tool, not yet reachable (it's not allowed, and the approval tool doesn't exist yet).

**You learn:** reusing a contract as a tool's input schema, and validating twice.

**Do:**

- Input schema: `TemplateInput` from `@repo/shared/fitness` (name, note, exercises with sets, rest, supersets).
- `safeParse` it, `POST /api/fitness/templates`, return the new id and the page to open: `/fitness/templates/<id>`.
- A 400 from the API comes back as the tool's error with the API's message, so Claude can fix and retry.

**Check:** in the MCP inspector (not through Claude), create a small test template, see it in Fitness, delete it.

---

## Part 3 · Approvals: contract, table, API

**Goal:** a place where "Claude wants to do X" waits for your answer.

**You learn:** a second long-poll, this time the other way round (the bridge waits for you).

**Do:**

- Contract `@repo/shared/assistant`: `Approval` `{ id, messageId, tool, title, lines: string[], status:
  "pending" | "approved" | "denied" | "expired", createdAt }`; `Chat` gets `approval: Approval | null` (the
  pending one, if any); `ApprovalDecision` `{ decision: "approve" | "deny" }`.
- Table `assistant_approvals`: `id`, `messageId` → messages (cascade), `tool`, `input` jsonb, `title`, `lines`
  jsonb, `status`, `createdAt`, `decidedAt`. Migration.
- Bridge routes (admin token): `POST /bridge/approvals` (create, returns id),
  `GET /bridge/approvals/:id` (long-poll ~20 s until it's no longer `pending`).
- Your route: `POST /api/assistant/approvals/:id` `ApprovalDecision`, only for your own thread's approvals,
  only while `pending`.
- Expiry: pending approvals older than 10 minutes become `expired` (checked on read, like stale messages).

**Check:** curl both sides: create an approval, see it in `GET /chat`, approve it, the bridge-side GET returns
`approved`.

---

## Part 4 · The `approve` tool

**Goal:** `mcp__rynes__approve`, the permission prompt tool.

**Do:**

- Input: what Claude Code sends (tool name, input). Find the current message id: the bridge passes it to the MCP
  server through an env var when it starts `claude` (`RYNES_MESSAGE_ID`).
- Build a readable summary: for `fitness_create_template`, the title is the template name and each line an
  exercise with its sets ("Bench press · 3 × 8 at 60 kg"); look exercise names up with the part 1 tool's API call.
  Unknown tools get a generic summary.
- Create the approval, then long-poll until decided. `approved` → `allow` with the input unchanged; `denied` →
  `deny` "David said no. Ask what to change."; `expired` → `deny` "No answer in 10 minutes."
- Bridge: add `--permission-prompt-tool mcp__rynes__approve`. Keep `fitness_create_template` out of
  `--allowedTools`. Raise the run timeout above the approval wait.

**Check:** with curl as "you", ask for a plan, approve via curl: template saved. Ask again, deny: nothing saved and
Claude asks what to change.

---

## Part 5 · The plan card

**Goal:** the approval as a card in the chat, with Save and Cancel.

**Do:**

- `components/chat/approval-card.tsx`: title, the lines, Cancel (outline) and Save (primary), 32px buttons.
- `actions.ts`: `decide(approvalId, decision)`, checks `requireAdmin`, calls the API; pending state per button,
  inline error on failure.
- Keep refreshing while an approval is pending (it's still "working"). After Save, the card shows "Saved" until
  Claude's reply arrives; an expired card says so, without buttons.
- Stories: pending, saving, approved, denied, expired, failed.

**Check:** the whole flow in the browser; Storybook builds, a11y clean.

---

## Part 6 · A push when Claude waits (optional)

**Goal:** you don't have to keep the chat open: "Your plan is ready to check."

**Do:** when an approval is created, send a push through the existing core notifications (see the push notes in
memory). Tapping it opens `/assistant`.

**Check:** lock the phone, ask from the laptop, the push arrives.

---

## Part 7 · Ship it

**Do:** migrate, merge (API and web deploy), on Legion `git pull`, `pnpm install`, restart the bridge.

**Check (= step 3 done):** on your phone, "Make me a 3-day push/pull/legs plan" → card → Save → the template is in
Fitness. Repeat with Cancel → nothing saved.

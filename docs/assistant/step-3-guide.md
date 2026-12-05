# Assistant · Step 3: more reads and a write, with your OK

## What we're building and why

After step 2, Claude can look at your workouts. Now it gets enough to actually **plan**: it can read your
exercises and your existing templates, and it can **save a new template** (a workout plan) to rynes.

Writing is a different kind of power than reading. A wrong read gives a wrong answer you can ignore; a wrong write
leaves something in your data. So the rule for this step is: **nothing is saved until you tap Save**. When Claude
wants to save a plan, your phone shows it as a card with **Save** and **Cancel**, and Claude waits for your answer.

Why build the approval into the system instead of just telling Claude "always ask first"?

- **A prompt is a request; a permission is a lock.** If the rule lives only in the instructions, a confused or
  misled model can skip it. If Claude Code itself refuses to run the write tool until an approval tool says yes,
  no wording in the conversation can get past it.
- **You see exactly what will be saved.** The card shows the actual data the tool is about to send, not Claude's
  description of it.

**Done when** you ask "Make me a 3-day push/pull/legs plan", see the plan as a card, tap Save, and it shows up in
Fitness. Tap Cancel instead, and nothing is saved.

Needs step 2 finished. Diagram: [Rynes assistant flow, page "Step 3 · Write tool"](https://claude.ai/artifact/NxRi7UduyMtLG6qbPjmRSp)

## How to use this guide

Same as before: **"guide me through part N"** or **"do part N"**, and tick the box when its check passes.

| # | Part | Where | Done |
|---|------|-------|------|
| 0 | How the approval works | reading | [ ] |
| 1 | More read tools | `apps/bridge/src/mcp/tools` | [ ] |
| 2 | `fitness_create_template` | `apps/bridge/src/mcp/tools` | [ ] |
| 3 | Approvals: contract, table, API | `packages/shared`, `apps/api` | [ ] |
| 4 | The `approve` tool Claude must ask before writing | `apps/bridge/src/mcp` | [ ] |
| 5 | The plan card with Save and Cancel | `apps/web` | [ ] |
| 6 | A push when Claude waits for you (optional) | API | [ ] |
| 7 | Ship it | Vercel, Legion | [ ] |

## The big picture

The whole round trip for "make me a plan":

```
① you ask ─► ② the bridge runs claude ─► ③ claude reads your exercises and templates
④ claude wants fitness_create_template ─► Claude Code asks the `approve` tool ─► API stores an approval (pending)
⑤ your phone shows the card ─► ⑥ you tap Save ─► API: approval approved ─► `approve` answers "allow"
⑦ fitness_create_template runs ─► POST /api/fitness/templates ─► ⑧ Claude: "Saved. Open it in Fitness."
```

Notice that step ④ to ⑥ is long-polling again, but the other way round: in step 1 the bridge waited for *your
message*; now the `approve` tool waits for *your decision*. Same technique, same API, new table.

### Decisions already made

- "Add a workout" means a **template**: `TemplateInput` in `@repo/shared/fitness` (name, note, exercises with
  their sets and rest). It's saved through the existing `POST /api/fitness/templates`, so the same checks as the
  template editor apply.
- Read tools go into `--allowedTools` and never ask.
- Write tools stay **out of** `--allowedTools`. Instead, the bridge passes
  `--permission-prompt-tool mcp__rynes__approve`, so Claude Code must ask that tool before every write.
- An approval waits up to 10 minutes. No answer counts as Cancel.

---

## Part 0 · How the approval works

### What you're building

Nothing yet: understanding.

### Why

The approval is the one clever piece of this step. If you understand who asks whom, the rest is ordinary code.

### How

In print mode, when Claude wants a tool that isn't in `--allowedTools`, Claude Code would normally just refuse
(nobody is there to ask). With `--permission-prompt-tool mcp__rynes__approve`, it instead **calls that tool** and
gives it the tool's name and the input Claude wants to send. The `approve` tool answers with a small JSON text:

- `{"behavior": "allow", "updatedInput": { …the input… }}`: go ahead (you could even change the input here);
- `{"behavior": "deny", "message": "…"}`: don't, and tell Claude why.

So the approve tool is just a function that can take as long as it likes to answer. Ours will put the request in
the database, wait for your tap, and answer accordingly. Before part 4, check the exact field names in the Claude
Code docs for `--permission-prompt-tool`: they're written here from memory.

### Check

You can explain why "always ask first" in the system prompt is weaker than this.

---

## Part 1 · More read tools

### What you're building

Three tools, one file each: `fitness_list_exercises`, `fitness_list_templates`, `fitness_get_template`.

### Why

To plan well, Claude needs to know what it can plan **with**. A template refers to exercises by **id**, so Claude
must see your exercise list with ids; and seeing your existing templates lets it match your style (sets, rest) or
build on a plan you already have.

### How, step by step

1. **`fitness_list_exercises`**: `GET /api/fitness/exercises`. Return one line per exercise: id, name, body
   part, equipment, and tracking (weight, bodyweight or time; it decides which set numbers make sense). Optional
   input: a body part, to filter. Description: "Use the ids from here when planning a template."
2. **`fitness_list_templates`**: `GET /api/fitness/templates`. One line each: name, owner, exercise names, number
   of working sets.
3. **`fitness_get_template`**: `GET /api/fitness/templates/:id`. The full plan: each exercise with its sets
   (warm-up or not, kg, reps or seconds), rest and supersets. Useful for "make me something like my Push day, but
   harder".
4. Add all three to `--allowedTools` in the bridge.
5. Extend the house rules: "Plan only with exercises from fitness_list_exercises, and use their ids."

### What to learn here

Choosing what a model needs to see, and in which shape.

### Check

On your phone, "Which exercises do I have for legs?" and "What's in my Push day?" both answer from real data.

---

## Part 2 · `fitness_create_template`

### What you're building

The write tool. At the end of this part it exists, but Claude can't use it yet: it isn't allowed, and the approval
tool doesn't exist yet. You'll test it directly in the Inspector.

### Why

Building it separately from the approval keeps each piece testable on its own: first "does saving work?", then
"does asking work?".

### How, step by step

1. **Input schema**: reuse `TemplateInput` from `@repo/shared/fitness`. Claude then sees exactly the shape the
   API expects, including the plain error messages (for example "Give every exercise at least one set.").
2. **Validate twice**: `safeParse` in the tool, so obvious mistakes come back to Claude immediately; the API
   checks again anyway.
3. **Save**: `POST /api/fitness/templates`. Return a short confirmation with the new id and where to find it:
   the page `/fitness/templates/<id>`.
4. **Errors**: a 400 from the API comes back as the tool's error with the API's sentence, so Claude can fix the
   plan and try again.

### What to learn here

Reusing a contract as a tool's input schema; why validating in two places isn't duplication.

### Check

In the Inspector, call it with a small template (one exercise, one set). It appears in Fitness. Delete it there.

---

## Part 3 · Approvals: contract, table, API

### What you're building

The place where "Claude wants to do this" waits for your answer: a contract, a table and a few routes.

### Why

The `approve` tool runs on Legion; your Save button is on your phone. Like the messages in step 1, they meet in
the database through the API.

### How, step by step

1. **Contract** (`@repo/shared/assistant`):
   - `Approval`: `{ id, messageId, tool, title, lines: string[], status, createdAt }`, where `status` is
     `"pending" | "approved" | "denied" | "expired"`. `title` and `lines` are what the card shows ("Push / Pull /
     Legs", "Bench press · 4 × 8 at 60 kg", …), prepared on Legion so the web doesn't need to understand each tool.
   - `Chat` gets `approval: Approval | null`: the one waiting for you, if any.
   - `ApprovalDecision`: `{ decision: "approve" | "deny" }`.
   - `ApprovalRequest` (what the bridge sends): `{ messageId, tool, input, title, lines }`.
2. **Table** `assistant_approvals`: `id`, `messageId` → messages (cascade), `tool`, `input` (jsonb: the exact
   input, kept for the record), `title`, `lines` (jsonb), `status`, `createdAt`, `decidedAt`. Generate, review,
   migrate.
3. **Routes for the bridge** (your token, admin only):
   - `POST /bridge/approvals` with `ApprovalRequest` → creates a pending approval, returns its id.
   - `GET /bridge/approvals/:id` → long-polls up to ~20 s until the status is no longer `pending`, then returns
     it. The approve tool calls it in a loop.
4. **Route for you**: `POST /api/assistant/approvals/:id` with `ApprovalDecision`. Only for approvals in your own
   threads, only while `pending` (otherwise 409 "This was already answered."). Sets the status and `decidedAt`.
5. **Expiry**: whenever approvals are read, pending ones older than 10 minutes become `expired`. Same idea as the
   stale replies in step 1: no background job needed.
6. Add `approval` to `GET /chat`.

### What to learn here

Modelling a request that waits for a person; the second long-poll; ownership checks on a decision.

### Check

With curl only: create an approval as the bridge, see it in `GET /chat`, approve it as you, and the bridge's
`GET /bridge/approvals/:id` returns `approved`. Create another and wait 10 minutes (or shorten the limit while
testing): it becomes `expired`.

---

## Part 4 · The `approve` tool

### What you're building

`mcp__rynes__approve`, the tool Claude Code must ask before any write.

### Why

This is the lock from part 0. Once it's in place, a write can only happen after a tap on your phone.

### How, step by step

1. **Which message is this?** The approval must belong to the reply being written. The bridge knows the message
   id; pass it to Claude's environment as `RYNES_MESSAGE_ID` when starting `claude`, and the MCP server (started
   by Claude) reads it from there.
2. **Make it readable.** Turn the tool input into `title` and `lines` for the card:
   - for `fitness_create_template`: the template name as the title, and one line per exercise with its sets
     ("Bench press · 4 × 8 at 60 kg", "Plank · 3 × 45 s"). The input only has exercise ids, so look the names up
     with the same API call as `fitness_list_exercises`.
   - for any other tool: the tool name as the title and the input as short lines, so even a tool you forgot to
     prepare for gets a usable card.
3. **Ask and wait.** Create the approval (`POST /bridge/approvals`), then call `GET /bridge/approvals/:id` in a
   loop until it's decided.
4. **Answer Claude Code:**
   - `approved` → allow, with the input unchanged;
   - `denied` → deny: "David said no. Ask him what to change.";
   - `expired` → deny: "No answer within 10 minutes. Nothing was saved."
5. **The bridge**: add `--permission-prompt-tool mcp__rynes__approve`; make sure `fitness_create_template` is
   **not** in `--allowedTools`; raise the run timeout from step 1 (10 minutes) above the approval wait, for
   example to 15.

### What to learn here

Claude Code's permission system, and passing context (the message id) from the bridge through Claude to a tool.

### Check

Still with curl as "you": ask for a small plan, see the approval in `GET /chat`, approve it with curl. The template
is saved and Claude confirms. Ask again and deny: nothing is saved, and Claude asks what to change.

---

## Part 5 · The plan card

### What you're building

The approval as a card in the chat, with Cancel and Save.

### Why

Curl was fine for testing; on your phone you want to see the plan and decide with one tap.

### How, step by step

1. **`components/chat/approval-card.tsx`**: the `title` as the card title (`type-h3`), the `lines` as a list,
   and two buttons: Cancel (outline) and Save (primary). Default button size, like every button in the app.
2. **`actions.ts`**: `decide(approvalId, decision)`: `requireAdmin()`, then the API call. Return `{ error }` on
   failure.
3. **Button states**: the tapped button shows a spinner and both are disabled while it's pending; a failure shows
   an inline error above the buttons and leaves them usable.
4. **After the tap**: the card shows "Saved" or "Cancelled" until Claude's reply arrives. An expired card says
   "No answer in time. Nothing was saved." without buttons.
5. **Keep refreshing**: a pending approval counts as "still working" for `use-refresh-while-working`, so the card
   appears without reloading.
6. **Stories**: pending, saving, saved, cancelled, expired, failed.

### What to learn here

A write button with every state `AGENTS.md` asks for: pending, success, failure.

### Check

The whole flow in the browser, then on your phone. Storybook builds, the a11y panel is clean.

---

## Part 6 · A push when Claude waits (optional)

### What you're building

A push notification, "Your plan is ready to check", when an approval is created.

### Why

Planning can take a minute. With a push you can put the phone away and come back when Claude needs you.

### How

When `POST /bridge/approvals` creates an approval, send a push to you through the existing core notifications (see
the push notes in memory for how the app sends them). Tapping it opens `/assistant`.

### Check

Lock the phone, ask from the laptop, and the push arrives when the card is ready.

---

## Part 7 · Ship it

### How

1. Migrate (the approvals table), open a PR, merge, and Vercel deploys the API and web.
2. On Legion: `git pull`, `pnpm install`, restart the bridge.

### Check (= step 3 done)

On your phone: "Make me a 3-day push/pull/legs plan" → the card → Save → the template is in Fitness. Do it again
and tap Cancel → nothing is saved, and Claude asks what to change.

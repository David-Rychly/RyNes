## What are the basic Git commands: clone, fetch, pull and push?

> Git/GitHub: Repository, Clone, Pull, Push, Fetch, .gitignore

- **Repository**: the project with its full history (`.git`); a *remote* (GitHub) is a shared copy.
- `git clone <url>` copies a remote repository to your machine.
- `git fetch` downloads new commits and branches from the remote **without changing your files**.
- `git pull` is `fetch` **plus merge** (or rebase) into your current branch.
- `git push` uploads your commits to the remote.
- **`.gitignore`** lists files Git shouldn't track: `node_modules`, build output, `.env` secrets, editor files.

```bash
git switch -c fix/login-redirect      # new branch
git add -p && git commit -m "Keep the next URL after sign-in"
git fetch origin && git rebase origin/main
git push -u origin fix/login-redirect # then open a pull request
```

### In plain words

`clone` copies a repo, `fetch` downloads new commits without touching your files, `pull` is fetch plus merge, and `push` uploads yours. `.gitignore` keeps `node_modules` and `.env` out.

### Go deeper

`.gitignore` doesn't affect files that are already tracked; `git rm --cached <file>` untracks them. A secret that was ever committed must be **rotated**: deleting it later doesn't remove it from history.

## How do you resolve merge conflicts?

> Git/GitHub: Merge Conflicts

A conflict happens when two branches change the same lines (or one edits a file the other deleted). Git stops and marks the conflicting parts:

```text
<<<<<<< HEAD
const LIMIT = 20;
=======
const LIMIT = 50;
>>>>>>> feature/bigger-pages
```

1. Open the files (`git status` lists them) and decide on the right result. Often it's a combination, not "mine" or "theirs". Talk to the other author if unsure.
2. Remove the markers, then **run the tests and the app**.
3. `git add` the files and continue (`git commit`, or `git rebase --continue`). You can always back out with `git merge --abort` / `git rebase --abort`.

Prevent them: small, short-lived branches, frequent rebasing on `main`, and consistent formatting (Prettier), so whitespace doesn't cause conflicts.

### In plain words

Git marks the lines both sides changed. Pick the right result (often a mix), remove the markers, run the tests, then add and continue. Small, short-lived branches mean fewer conflicts.
## How do you collaborate with Git in a team?

> How do you handle version control and collaboration using Git?

- **Trunk-based or GitHub flow**: short-lived feature branches off `main`, merged through **pull requests**.
- PRs are small and focused, with a clear description and screenshots for UI; at least one **code review**.
- **CI** runs lint, type checks, tests and a build on every PR; branch protection requires it to pass.
- Clear commit messages (what and why); squash or rebase for a readable history.
- **Preview deployments** per PR, so reviewers and designers can try the change.
- Feature flags for unfinished work, instead of long-lived branches.

### In plain words

Short-lived branches, pull requests with a review, CI that has to pass before merging, and a preview deploy per PR so people can click through the change.

### Go deeper

Conventional Commits (`feat:`, `fix:`) enable automatic changelogs and versioning. CODEOWNERS routes reviews to the right people. Review for correctness, readability and risk, not personal style; let tools handle style.

## What is the difference between npm, yarn and pnpm?

> Explain the difference between npm and yarn.

All three install packages from the npm registry and run scripts; they differ in speed, disk use and strictness.

- **npm** ships with Node; the lockfile is `package-lock.json`. Fine for most projects.
- **Yarn** came along when npm was slow and non-deterministic, bringing lockfiles, parallel installs and workspaces. Yarn Berry adds Plug'n'Play (no `node_modules`).
- **pnpm** stores each package version **once** on disk and links it into projects, so it's fast and space-efficient. Its strict `node_modules` stops you importing packages you didn't declare. It has excellent monorepo workspaces. This repo uses pnpm with Turborepo.

Whichever you pick: commit the lockfile, use one manager per repo (pin it with `packageManager` in `package.json`), and install with the frozen lockfile in CI (`npm ci`, `pnpm install --frozen-lockfile`).

### In plain words

Same registry, different installers. pnpm is the fastest and most disk-friendly, and it's strict: you can't import a package you didn't list. Whatever you pick, commit the lockfile and install with it frozen in CI.
## How do you use AI-assisted development tools responsibly?

> AI-assisted development: Cursor, prompt engineering, token efficiency, AI-generated code risks, and using AI within an existing codebase
> And now that AI assistants write a large share of the code, what separates engineers is knowing why something behaves the way it does, spotting when generated code is subtly wrong, and picking the right tool for the job.

How I use them (Cursor, Claude Code, Copilot):

- **Give context, not just a prompt**: point at the relevant files, conventions and constraints. Project instruction files (`CLAUDE.md`, Cursor rules) describe the architecture once for every session. That's what makes AI useful *in an existing codebase*.
- **Small, verifiable steps**: ask for a plan first, then one change at a time, with tests. Review the diff like a colleague's PR.
- **Token efficiency**: focused context (the right files, not the whole repo), reusable instructions instead of repeating them, and new sessions for new tasks, which keep the model accurate and cheaper.
- **Use it for** boilerplate, tests, refactors, exploring unfamiliar code, and first drafts; keep design decisions and the final review for yourself.

**Risks** of generated code: plausible but wrong logic, invented APIs, outdated patterns, security holes (injection, missing auth checks), licence issues, and leaking secrets or private code in prompts. Mitigate with tests, linting, type checks, code review, and company policy on which tools may see which code.

### In plain words

Treat it like a fast junior: give it context (project rules, the right files), go in small steps, and review every diff like a PR. Tests and lint catch what you miss. Never paste secrets.

### Go deeper

The skill that matters more now: reading code critically and knowing the fundamentals, so you notice when an answer is subtly wrong (a stale closure, a race condition, an N+1 query). Agentic tools can run tests and fix their own errors, so investing in fast, reliable tests and lint rules pays off twice.

## How do you go from a Figma design to code?

> UI Development: Figma, Dev Mode, design-to-code workflow

1. **Understand the design first**: flows, states (loading, empty, error, hover, disabled) and breakpoints. Ask the designer about anything missing before coding.
2. **Use Dev Mode** to inspect spacing, typography, colors and assets, and to read the **variables (tokens)** rather than raw hex values.
3. **Map to the design system**: reuse existing components and tokens, and flag differences (a new shade, odd spacing) instead of hard-coding them.
4. Build components in **Storybook** with all their states, and compare with the design (side by side, or visual tests).
5. Review the result **with the designer** on a preview deployment, at real screen sizes.

### In plain words

Understand the flow and all the states first, read spacing and colours from Dev Mode as tokens rather than hex values, build from existing components, then review the result with the designer on real devices.

### Go deeper

Keep tokens in one source shared by design and code (Figma variables exported to `tokens.json`, then generated CSS variables), as this repo's `packages/ui/tokens.json` does. Figma's MCP server and Code Connect let AI tools and Dev Mode use your real components instead of generic code.

## What are the basics of Angular?

> Angular basics: Components, Modules, Data Binding, Angular CLI, Dependency Injection

- **Components**: a TypeScript class with a template and styles (`@Component`). Modern Angular uses **standalone** components that import what they need.
- **Modules** (`NgModule`): the older way to group components and providers; now optional.
- **Data binding**: interpolation `{{ name }}`, property `[disabled]="busy"`, event `(click)="save()"`, and two-way `[(ngModel)]="title"`. **Signals** (`signal()`, `computed()`) are the modern reactive state.
- **Dependency injection**: services marked `@Injectable` are provided by Angular's injector and requested via `inject()` or constructor parameters. Easy to share and to mock in tests.
- **Angular CLI**: `ng new`, `ng generate component`, `ng serve`, `ng build`, `ng test`.

```ts
@Component({
  selector: "app-task",
  template: `<button (click)="toggle()" [class.done]="done()">{{ title() }}</button>`,
})
export class TaskComponent {
  title = input.required<string>();
  done = signal(false);
  private tasks = inject(TaskService);
  toggle() { this.done.update((d) => !d); this.tasks.save(this.title(), this.done()); }
}
```

### In plain words

A full framework: components with templates, dependency injection for services, a CLI, and signals for state. Same ideas as React, just more batteries included and more conventions.

### Go deeper

Compared with React: Angular is a full framework (router, forms, HTTP, DI built in) with strong conventions, while React is a UI library you combine with others. Angular is moving from Zone.js change detection to signals and "zoneless" apps, which is closer to fine-grained reactivity.

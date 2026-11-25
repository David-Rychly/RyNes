## What kinds of tests are there, and what are their trade-offs?

> Explain different types of JavaScript testing (unit, integration, e2e) and their trade-offs.

- **Unit tests** check one function or component in isolation. Fast, precise about what broke, cheap to write, but they can pass while the pieces don't work together.
- **Integration tests** check several units together (a form with its validation and a mocked API). They catch more real bugs per test and survive refactoring better.
- **End-to-end tests** drive the real app in a browser (Playwright, Cypress). They give the most confidence, but they're slow, flakier and costlier to maintain.

A healthy mix is the "testing trophy": static checks (TypeScript, ESLint) at the base, many integration tests, unit tests for tricky logic, and a few e2e tests for critical journeys (sign-in, checkout).

### In plain words

Unit tests are fast and precise but can't see how things fit together. Integration tests check a few pieces working together and give the best value. E2E tests drive the real app in a browser: the most confidence, but slow and flaky. Write lots of integration tests and a handful of e2e ones for critical flows.

### Go deeper

Test behaviour, not implementation: what the user sees and does, not internal state or which hooks were called. Tests that break on every refactor cost more than they save. Visual regression tests (Chromatic, Playwright screenshots) and accessibility checks (axe) catch whole classes of bugs that assertions miss.

## How do you write unit tests with Jest and React Testing Library?

> How do you write unit tests in React using Jest and React Testing Library?

Render the component, find elements **the way a user would** (by role and accessible name), interact with `user-event`, and assert on what's visible. Mock the network at the boundary (MSW), not your own modules.

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("marks a task as done", async () => {
  const onToggle = vi.fn(); // or jest.fn()
  render(<TaskRow task={{ id: "1", title: "Water the plants", done: false }} onToggle={onToggle} />);

  await userEvent.click(screen.getByRole("checkbox", { name: "Water the plants" }));

  expect(onToggle).toHaveBeenCalledWith("1");
});

test("shows an error when saving fails", async () => {
  server.use(http.post("/api/tasks", () => HttpResponse.error()));
  render(<NewTaskForm />);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save");
});
```

### In plain words

Render the component, find things the way a user would (by role and label), click, and assert on what's visible. Don't test internal state.

### Go deeper

Query priority: `getByRole` > `getByLabelText` > `getByText` > `getByTestId`. `findBy*` waits for async UI; `queryBy*` returns `null` to assert something is absent. Many projects use **Vitest** instead of Jest now: the same API, faster, and native ESM and TypeScript.

## How do you do end-to-end testing with Cypress or Selenium?

> Explain end-to-end testing using Cypress or Selenium.

An e2e test opens the app in a real browser and goes through a journey like a user: sign in, add a task, see it in the list. **Selenium** (WebDriver) drives any browser from many languages, but tests are verbose and need explicit waits. **Cypress** runs inside the browser, with automatic waiting, time-travel debugging and a great developer experience, but it's JavaScript-only and limited across tabs and origins. **Playwright** is the common choice now: fast, auto-waiting, every engine (Chromium, Firefox, WebKit), parallel by default.

```ts
test("adds a task", async ({ page }) => {
  await page.goto("/tasks");
  await page.getByRole("button", { name: "New task" }).click();
  await page.getByLabel("Title").fill("Clean the gutters");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Clean the gutters" })).toBeVisible();
});
```

### In plain words

A real browser clicking through real flows. Selenium is the old, verbose one; Cypress and Playwright auto-wait and are much nicer. Keep e2e tests to the journeys that must never break.

### Go deeper

Make e2e tests reliable: seed test data through the API, don't depend on other tests, use resilient locators (roles, not CSS classes), never use fixed `sleep`s, and keep the suite small and focused on critical paths. Run it on preview deployments in CI, and record traces or videos for failures.

## How would you test async code without a testing framework?

> How would you test asynchronous code without external testing frameworks?

Write a tiny runner: each test is an `async` function, `await` it inside `try/catch`, and compare results with `node:assert`. Node also ships a built-in runner (`node --test`), so "no external framework" doesn't mean no tools.

```js
import assert from "node:assert/strict";

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test("retries until success", async () => {
  let calls = 0;
  // A TypeError counts as a network error, so withRetry retries it.
  const result = await withRetry(async () => (++calls < 3 ? Promise.reject(new TypeError("offline")) : "ok"), 3, 1);
  assert.equal(result, "ok");
  assert.equal(calls, 3);
});

test("rejects after the last attempt", async () => {
  await assert.rejects(() => withRetry(() => Promise.reject(new Error("down")), 2, 1), /down/);
});

for (const { name, fn } of tests) {
  try { await fn(); console.log("✓", name); }
  catch (e) { console.error("✗", name, e); process.exitCode = 1; }
}
```

### In plain words

`node:assert` and a loop over async test functions. And always `await`, or the test finishes before the assertion runs.

### Go deeper

To test timers without waiting, inject the clock or delay function (pass `sleep` as a parameter), or use fake timers (`node:test` has `mock.timers`). Always `await` or return the promise; otherwise the test "passes" before the assertion runs.

## How do you debug JavaScript and React apps effectively?

> How do you debug JavaScript and React applications effectively?

1. **Reproduce it reliably** and shrink it to the smallest case.
2. Use the **debugger**, not just `console.log`: breakpoints, conditional breakpoints, logpoints, "pause on caught exceptions", and stepping through async code. The `debugger;` statement works too.
3. **React DevTools**: inspect props, state and hooks, see why components rendered, and edit state live.
4. **Network panel** for request and response problems, and **Application** for storage and service workers.
5. Bisect: `git bisect` to find the commit that broke it, or comment out halves of the code.
6. Write a failing test that reproduces the bug, then fix it, so it stays fixed.

### In plain words

Reproduce it reliably first. Then use breakpoints instead of guessing with `console.log`, React DevTools to see props, state and why something rendered, and `git bisect` if it used to work.

### Go deeper

Source maps make production stack traces readable; upload them privately to your error tracker. "Rubber ducking" (explaining the bug aloud, step by step) solves a surprising share of bugs. Check your assumptions first: is the code you're reading actually the code that runs (cache, build, wrong branch)?

## How do you troubleshoot runtime errors in production that aren't in your console?

> How do you troubleshoot runtime errors occurring in production that aren't visible in the browser console?
> How would you implement a robust frontend monitoring and logging system?

You need the errors to come **to you**: you can't see users' consoles.

1. **Error tracking** (Sentry, Datadog, Bugsnag): global handlers for `error` and `unhandledrejection`, React error boundaries that report, **source maps** uploaded privately, and context with each error (release, route, browser, user id, breadcrumbs of recent actions and requests).
2. **Structured logging** of important events and API failures, with a request id shared with the backend so you can follow one request end to end.
3. **Real-user monitoring**: Core Web Vitals and custom timings (`web-vitals`), sampled.
4. **Session replay** for hard-to-reproduce UI bugs, with sensitive fields masked.
5. **Alerts** on error-rate spikes per release, and dashboards. Tag releases so you can see which deploy introduced an error, and roll back fast.

```ts
window.addEventListener("error", (e) => report({ message: e.message, stack: e.error?.stack }));
window.addEventListener("unhandledrejection", (e) => report({ message: String(e.reason) }));
onINP((metric) => navigator.sendBeacon("/rum", JSON.stringify(metric)));
```

### In plain words

You can't see users' consoles, so errors have to come to you: an error tracker like Sentry with source maps, release tags and breadcrumbs, plus alerts when the error rate jumps after a deploy.

### Go deeper

Group errors by fingerprint and fix by impact (users affected), not count. Filter out noise from browser extensions and bots. Use `sendBeacon` or `fetch` with `keepalive` so reports survive the page closing. Scrub personal data before sending (GDPR).

## Users report intermittent UI glitches in some browsers. How do you troubleshoot?

> Users report intermittent UI glitches in different browsers—how would you troubleshoot?

1. **Collect details**: which browser and version, OS, device, screen size, zoom, extensions, and the steps. Session replays and error reports with user agents help a lot.
2. **Reproduce** in that exact environment: BrowserStack or Sauce Labs for real devices, Playwright with WebKit and Firefox, remote debugging on a phone.
3. "Intermittent" usually means **timing or state**: race conditions, slow networks (throttle), cached old assets after a deploy, a hydration mismatch, or a fonts or images loading order that causes layout shifts.
4. Check **compatibility**: features not supported there (caniuse, Baseline), CSS differences (flex `gap` in old Safari, `100vh` on mobile), and polyfills missing from your browserslist.
5. Fix, add a regression test in that browser, and monitor.

### In plain words

Get the exact browser, device and steps, reproduce it on that browser (BrowserStack, or Playwright with WebKit), and suspect timing: slow networks, race conditions, a stale cached bundle. Check caniuse for unsupported features.
## A critical feature fails during peak traffic. How do you mitigate it?

> A critical UI feature is failing during peak traffic—how do you mitigate the issue?

**First stop the bleeding, then find the cause.**

1. **Mitigate**: turn the feature off or degrade it with a **feature flag** (show a simpler version or cached data), roll back the last deploy if it's related, and communicate with a status banner.
2. **Look**: error tracking and dashboards. Is it the frontend (a JS error, too many requests) or the backend (timeouts, 429s, 5xx)? Since it's at peak, suspect load: rate limits, an overloaded API, exhausted database connections, the CDN not caching.
3. **Reduce load from the frontend**: cache responses, deduplicate and debounce requests, retry with backoff and jitter (no retry storms), stop polling in background tabs.
4. **Fix and prevent**: load testing before big events, autoscaling, circuit breakers, and graceful-degradation states designed in advance. Write a blameless postmortem.

### In plain words

Stop the bleeding first: flip the feature flag off or roll back. Then dig into the dashboards. Make sure the frontend isn't making it worse by retrying in a tight loop.

### Go deeper

The frontend can amplify an outage: 100,000 clients retrying instantly is a self-inflicted DDoS. Exponential backoff with jitter, `Retry-After` support, and serving stale data (`stale-while-revalidate`) keep the UI usable while the backend recovers.

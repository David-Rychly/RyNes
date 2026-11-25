## How does the event loop work?

> Explain the event loop with microtasks and macrotasks.
> How does the JavaScript Event Loop work?
> How does JavaScript work asynchronously?
> How many callback queues are there, and which has the highest priority?
> Event Loop (JavaScript topics list)
> Then they asked me about the Event loop and Virtual DOM.
> Microtasks vs macrotasks
> Why Promise callbacks run before setTimeout
> Why the event loop belongs to the host environment, not the language

JavaScript runs on one thread with one call stack. Slow work (timers, network, I/O) is handed to the host (the browser or Node). When it's done, its callback is queued. The event loop repeats:

1. Run the current task until the call stack is empty.
2. Run **all** microtasks: promise callbacks, `await` continuations, `queueMicrotask`, `MutationObserver`. Microtasks added meanwhile run too.
3. The browser may render (`requestAnimationFrame`, style, layout, paint).
4. Take the next **macrotask** (task): `setTimeout`, `setInterval`, I/O, UI events, `MessageChannel`.

So microtasks have the highest priority: a resolved promise always runs before a `setTimeout(…, 0)`.

```js
console.log("1 sync");
setTimeout(() => console.log("4 timeout"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
console.log("2 sync");
// 1 sync, 2 sync, 3 microtask, 4 timeout
```

### In plain words

JS does one thing at a time. Slow stuff (timers, fetch) is handed to the browser, and its callback gets queued when it's done. After each task, the loop first drains all the microtasks (promises), then lets the browser paint, then takes the next normal task (timers, clicks). That's why a resolved promise always beats `setTimeout(0)`.

### Go deeper

- The loop isn't part of ECMAScript. The language defines jobs (promise jobs); the HTML spec and Node (libuv) define tasks, rendering and timers. That's why browsers and Node differ.
- Node has phases (timers → pending → poll → check → close). `process.nextTick` runs before promise microtasks, and `setImmediate` runs in the check phase.
- Browsers have several task sources (timers, user input, network) and may prioritise user input; the spec only guarantees order within one source.

## What are callbacks?

> What are callbacks?

A callback is a function you pass to another function so it can call it later, for example when a timer fires, an event happens or data arrives. They're the base of async JavaScript, but nested callbacks become "callback hell" and error handling gets scattered, which is why promises and `async`/`await` exist.

```js
button.addEventListener("click", () => console.log("clicked"));

readFile("a.txt", (err, data) => {
  if (err) return console.error(err);
  console.log(data);
});
```

### In plain words

A function you pass in so someone can call it later: on click, when the timer fires, when data arrives. They work fine until you nest five of them; that's why promises exist.

### Go deeper

Callbacks can be synchronous (`array.map(fn)`) or asynchronous (`setTimeout(fn)`). An API that is *sometimes* sync and sometimes async (sometimes called "releasing Zalgo") is a classic bug source. Promises always call back asynchronously, which avoids it.

## How do you handle async code with Promises and async/await?

> How do you handle asynchronous code using async/await and Promises?
> Promises, async/await (JavaScript topics list)

A promise is a placeholder for a future value: *pending*, then *fulfilled* or *rejected*. `async` functions always return a promise, and `await` pauses that function (not the thread) until the promise settles. Handle errors with `try/catch`.

```ts
async function loadFills(carId: string) {
  try {
    const res = await fetch(`/api/fuel/${carId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    reportError(error);
    return [];
  }
}
```

### In plain words

A promise is a value that isn't there yet. `await` pauses just that function until it is, so you write async code top to bottom and catch errors with `try/catch`. Don't forget `fetch` doesn't throw on a 404 by itself.

### Go deeper

- `fetch` only rejects on network errors, not on 404 or 500; check `res.ok`.
- `await` in a loop runs requests one after another. If they're independent, start them all and `await Promise.all(...)`.
- An unhandled rejection fires `unhandledrejection` in browsers and crashes Node by default.

## What is the difference between Promise.all, allSettled, any and race?

> Explain the difference between Promise.all(), Promise.allSettled(), and Promise.any().

| Method | Resolves when | Rejects when |
| --- | --- | --- |
| `Promise.all` | all fulfil, with an array of values | **any** rejects (fail fast) |
| `Promise.allSettled` | all settle, with `{ status, value / reason }` per item | never |
| `Promise.any` | the **first** fulfils | all reject (`AggregateError`) |
| `Promise.race` | the first settles, either way | the first settles with a rejection |

```js
const [user, tasks] = await Promise.all([getUser(), getTasks()]); // need both

const results = await Promise.allSettled(widgets.map(load));      // show what loaded
const fastest = await Promise.any([mirrorA(), mirrorB()]);        // first success wins
```

### In plain words

`all` when you need everything (fails fast on the first error), `allSettled` when you want every result, good or bad, `any` for the first success, and `race` for whoever finishes first, success or failure.

### Go deeper

`Promise.all` doesn't cancel the other promises when one fails; they keep running. To cancel, share an `AbortController` and abort it in a `catch`. `Promise.race` with a timer is the classic timeout pattern, though `AbortSignal.timeout(ms)` is cleaner for `fetch`.

## What happens when you mix async/await with .then()/.catch()?

> What happens when you mix async/await with .then()/.catch()?

It works, because both are promises, but it's harder to read and easy to get wrong. The common bugs are forgetting to `return` or `await` the chain, so errors escape the `try/catch`, and a `.catch` that swallows the error and makes the result `undefined`.

```js
async function save() {
  try {
    fetch("/api").then((r) => r.json()); // not awaited: a rejection escapes the try
  } catch {
    // never runs for that rejection
  }
}

const data = await fetch("/api").then((r) => r.json()).catch(() => null); // fine, if null is intended
```

Pick one style per function. `await x.catch(handle)` is fine for "default on failure".

### In plain words

It works, they're the same promises underneath, but it's easy to forget an `await` and then your `try/catch` doesn't catch anything. Pick one style per function.
## How do you keep the UI responsive during long work? (event loop starvation)

> Event-loop starvation
> How to yield control to keep UI responsive

If a task or an endless chain of microtasks runs for long, the browser can't render or handle input: the page freezes. Microtasks are worse, because the loop drains them all before rendering. Split long work into chunks and yield back to the loop between them.

```js
async function processAll(items) {
  for (let i = 0; i < items.length; i++) {
    process(items[i]);
    if (i % 500 === 0) await yieldToMain(); // let the browser paint and handle clicks
  }
}

const yieldToMain = () =>
  globalThis.scheduler?.yield?.() ?? new Promise((resolve) => setTimeout(resolve, 0));
```

### In plain words

If you crunch for a second straight, nothing can paint or respond to clicks. Chop the work into chunks and give the browser a breather between them, or move it to a Web Worker.

### Go deeper

Tasks over 50 ms count as *long tasks* and hurt INP. Options: `scheduler.yield()`, `requestIdleCallback` for low-priority work, Web Workers for CPU-heavy work, and React's `useTransition` for expensive renders.

## What does this print? (setTimeout vs Promise)

> Find the output: `increment()` with `setTimeout` and `Promise.resolve().then`, then `console.log("sync:", count)`
> Output-based questions on Promises, setTimeout, async/await, and the Event Loop
> Promise & Async/Await Output Questions → Especially involving the Event Loop, Microtasks, and Macrotasks.

```js
let count = 0;
function increment() {
  setTimeout(() => {
    count++;
    console.log("timeout:", count);
  }, 0);

  Promise.resolve().then(() => {
    count++;
    console.log("promise:", count);
  });
}

increment();
console.log("sync:", count);
```

```text
sync: 0
promise: 1
timeout: 2
```

Synchronous code runs first. Then the microtask queue (the promise) is drained, then the next macrotask (the timeout) runs.

### In plain words

`sync: 0`, `promise: 1`, `timeout: 2`. Sync code first, then the promise (a microtask), then the timeout (a macrotask). Each callback bumps the counter.
## What does this print? (await and timers)

> Find the output: `main()` with `test()` returning a Promise around `setTimeout`, logging A, B, C and D

```js
let count = 0;

function test() {
  return new Promise((resolve) => {
    setTimeout(() => {
      count++;
      resolve(count);
    }, 0);
  });
}

async function main() {
  console.log("A", count);
  const p1 = test();
  count++;
  const p2 = test();
  const result1 = await p1;
  console.log("B", result1, count);
  const result2 = await p2;
  console.log("C", result2, count);
}

main();
console.log("D", count);
```

```text
A 0
D 1
B 2 2
C 3 3
```

1. `main` runs synchronously up to the first `await`: logs `A 0`, schedules timer 1, sets `count` to 1, schedules timer 2.
2. `await p1` suspends `main`, so `D 1` logs.
3. Timer 1: `count` becomes 2 and resolves `p1` with 2; `main` resumes as a microtask and logs `B 2 2`.
4. Timer 2: `count` becomes 3, logs `C 3 3`.

### In plain words

`A 0`, `D 1`, `B 2 2`, `C 3 3`. `main` runs until its first `await`, so `D` logs before anything resolves. Then the two timers fire in order, each bumping `count` and letting `main` continue one step.
## How would you implement a retry for failed API calls?

> How would you implement a retry mechanism for failed API calls?

Retry only errors that may pass (network errors, 429, 5xx), not 4xx. Wait longer each time (exponential backoff) with random jitter so many clients don't retry in sync, and cap the attempts.

```ts
async function withRetry<T>(fn: () => Promise<T>, attempts = 3, baseMs = 300): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= attempts || !isRetryable(error)) throw error;
      const delay = baseMs * 2 ** (attempt - 1) * (0.5 + Math.random());
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

const isRetryable = (e: unknown) =>
  e instanceof TypeError /* network */ || (e instanceof HttpError && (e.status === 429 || e.status >= 500));
```

### In plain words

Try again, waiting longer each time, and give up after a few attempts. Only retry things that might work next time, like network errors and 5xx, not a 400 or a 403.

### Go deeper

Respect a `Retry-After` header. Retry only *idempotent* requests (GET, PUT, DELETE), or send an idempotency key with a POST so a retried payment isn't charged twice. Support an `AbortSignal` so a user leaving the page stops the retries. Libraries like TanStack Query do this for you.

## How do you run several async API calls efficiently?

> How would you handle multiple asynchronous API calls efficiently?

Start independent requests together and `await` them together. Run them in sequence only when one needs the other's result. For many calls, limit concurrency so you don't flood the server or the browser's connection pool.

```js
// Parallel: total time ≈ the slowest call
const [user, tasks] = await Promise.all([getUser(id), getTasks(id)]);

// Limited concurrency: at most 5 at a time
async function mapLimit(items, limit, fn) {
  const results = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}
```

### In plain words

If the calls don't depend on each other, fire them together instead of awaiting one by one. Sequential awaits are the classic accidental waterfall.

### Go deeper

Other options are batching (one request for many ids), deduplicating identical in-flight requests, caching, and `Promise.allSettled` when partial results are fine. On the server, the same ideas stop one slow upstream from blocking a whole response.

## How do you handle errors globally in a JavaScript app?

> How do you implement proper error boundaries in JavaScript applications?

Handle errors close to where you can recover (a `try/catch` around a request, showing an error state). Then add safety nets for what escapes: `window.onerror` / the `error` event, `unhandledrejection` for promises, and in React, error boundaries per part of the screen, so one broken widget doesn't blank the page. Report all of them to monitoring.

```js
window.addEventListener("error", (e) => report(e.error));
window.addEventListener("unhandledrejection", (e) => report(e.reason));
```

### In plain words

Catch errors where you can show something useful. For everything else, add global listeners that report to your error tracker, and in React wrap parts of the page in error boundaries so one broken widget doesn't kill the whole page.

### Go deeper

React error boundaries catch errors during render, in lifecycle methods and in constructors, but not in event handlers, async code or SSR; handle those with `try/catch` yourself. Design boundaries like the dashboard here: each card in its own boundary, with an error state sized to what failed and a retry button.

## What is the difference between REST and GraphQL?

> Explain the difference between REST APIs and GraphQL.

**REST** exposes **resources** at URLs (`GET /tasks/42`) and uses HTTP methods and status codes; each endpoint returns a fixed shape. **GraphQL** exposes **one endpoint** with a typed schema, and the client sends a query describing exactly the fields it wants, possibly across several related resources in one request.

| | REST | GraphQL |
| --- | --- | --- |
| Data shape | Fixed per endpoint: over- or under-fetching | Exactly what the query asks |
| Requests for nested data | Often several | One |
| Caching | Simple HTTP caching (CDN, ETags) | Harder; needs client caches (Apollo, urql) |
| Errors | HTTP status codes | Usually `200` with an `errors` array |
| Typing | Add OpenAPI or a shared schema | Built-in schema and introspection |

REST is simpler and caches well; GraphQL shines with many clients needing different data (mobile and web) and deeply related data.

### In plain words

REST: one URL per resource, and the server decides the shape. GraphQL: one endpoint, and the client asks for exactly the fields it wants, across relations, in one request. REST is simpler and caches nicely; GraphQL shines when lots of clients need different data.

### Go deeper

GraphQL risks: the N+1 query problem on the server (solved with DataLoader batching), expensive queries from clients (use depth and complexity limits, persisted queries), and harder rate limiting. Typed REST alternatives: tRPC, or a shared zod contract as in this repo.

## How do you design a REST API? Which HTTP methods do you use?

> How do you design a REST API?
> HTTP Methods (API & Tools topics list)

- **Nouns for resources**, plural, nested only for clear ownership: `/tasks`, `/tasks/42`, `/members/7/tasks`.
- **Methods for actions**: `GET` reads (safe, cacheable), `POST` creates, `PUT` replaces, `PATCH` partly updates, `DELETE` removes. `GET`, `PUT` and `DELETE` are **idempotent** (repeating them changes nothing more); `POST` isn't.
- **Correct status codes** and a consistent error shape: `{ "error": { "code": "validation", "fields": { "title": "Required" } } }`.
- **Pagination, filtering, sorting** with query parameters: `GET /tasks?status=todo&sort=-dueOn&cursor=abc&limit=20`.
- **Validate** every input, and **authenticate and authorise** every request.
- **Version** the API (`/v1` or a header) and evolve it without breaking clients: add fields, don't rename them.
- **Document** it (OpenAPI) and keep a typed contract shared with clients.

```text
GET    /api/tasks?status=todo   200  list
POST   /api/tasks               201  created (Location: /api/tasks/42)
PATCH  /api/tasks/42            200  updated
DELETE /api/tasks/42            204  no content
```

### In plain words

Nouns for resources, HTTP methods for actions, proper status codes, and query params for filtering and paging. GET, PUT and DELETE are safe to retry; POST isn't.

### Go deeper

Cursor pagination is stable when items are added, unlike `offset`. Use `ETag` with `If-None-Match` for caching, and `If-Match` for optimistic concurrency. Idempotency keys make `POST` safe to retry. Rate-limit with `429` and `Retry-After`.

## Which HTTP status codes should you know?

> Status Codes (API & Tools topics list)

- **2xx success**: `200 OK`, `201 Created`, `204 No Content`.
- **3xx redirect**: `301`/`308` permanent, `302`/`307` temporary, `304 Not Modified` (cache still valid).
- **4xx the client's fault**: `400 Bad Request`, `401 Unauthorized` (not signed in), `403 Forbidden` (signed in, but not allowed), `404 Not Found`, `409 Conflict`, `422 Unprocessable Content` (validation), `429 Too Many Requests`.
- **5xx the server's fault**: `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout`.

Retry `429` and `5xx` (with backoff); don't retry other `4xx`, because they'll fail again.

### In plain words

2xx all good, 3xx go elsewhere, 4xx your fault, 5xx our fault. Worth knowing: 401 means not signed in, 403 means signed in but not allowed, 404 not found, 422 validation failed, 429 slow down. Retry 429 and 5xx, not the other 4xx.

### Go deeper

`307`/`308` keep the method and body on redirect, while `301`/`302` may turn a `POST` into a `GET`. For a resource the user isn't allowed to know exists, return `404` instead of `403`.

## Node.js is single-threaded. How does it handle many tasks at once?

> Node.js is a single-threaded language, right?
> However, I want to perform multiple tasks at the same time. How does Node.js handle that?
> Understanding the event loop well gives you insight into when Node is a good choice (I/O-heavy work) and when it's a poor one (CPU-intensive processes).

Your JavaScript runs on **one thread**, but Node itself isn't single-threaded. I/O (network, files, database) is **non-blocking**: Node hands it to the operating system or to libuv's thread pool, and continues with other requests. When the I/O completes, its callback is queued on the **event loop**. So one thread can serve thousands of concurrent connections, because most of the time they're waiting on I/O, not using the CPU.

That makes Node great for I/O-heavy work (APIs, proxies, real-time apps) and poor for **CPU-heavy** work (image processing, big calculations), which blocks the one thread and stalls every request. For that, use worker threads, a separate service, or a job queue.

### In plain words

Your JS runs on one thread, but I/O like database calls, files and network is handed off, so the thread serves other requests while waiting. Great for APIs; bad for CPU-heavy work, which blocks everyone.

### Go deeper

libuv's thread pool (4 threads by default, `UV_THREADPOOL_SIZE`) runs file system work, DNS lookups, `crypto` and `zlib`; network sockets use the OS's async mechanisms (epoll, kqueue, IOCP) directly. To use all CPU cores for a web server, run several processes (the `cluster` module, PM2, or containers) behind a load balancer.

## How do worker threads work in Node.js?

> What if I want to call multiple threads?
> What does worker do?
> If it is single-threaded, then how come another thread came into place?
> How can multiple threads work together in the same Node.js process?

`worker_threads` runs JavaScript on **extra threads inside the same process**. Each worker has its **own V8 isolate, event loop and memory**, so "single-threaded" stays true *per event loop*. Workers communicate with the main thread by **message passing** (`postMessage`, structured clone), can **transfer** `ArrayBuffer`s without copying, and can share memory through `SharedArrayBuffer` with `Atomics` for synchronisation.

```js
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

if (isMainThread) {
  const worker = new Worker(new URL(import.meta.url), { workerData: 40 });
  worker.on("message", (result) => console.log("fib =", result));
} else {
  const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
  parentPort.postMessage(fib(workerData)); // CPU work off the main thread
}
```

Use them for CPU-heavy tasks; for I/O, async code is already enough, and workers would only add overhead. In practice you use a **pool** of workers (Piscina) instead of creating one per task.

### In plain words

Extra threads in the same process, each with its own event loop and memory, talking through messages. Use them for CPU work only; async I/O doesn't need them.
## What is Express middleware, and is it sync or async?

> What is middleware and why do we use it?
> Is middleware synchronous or asynchronous?
> How do you perform asynchronous operations inside middleware?

Middleware is a function `(req, res, next)` in the request pipeline. Each one can read or change the request and response, **end** the response, or call `next()` to pass control on. It's used for cross-cutting work: logging, parsing bodies, authentication, CORS, rate limiting, validation and error handling, so route handlers stay focused.

Middleware can be **either**. Express calls it synchronously, but you can do async work and call `next()` when done. Async errors must be passed to `next(err)` in Express 4; **Express 5** catches rejected promises automatically.

```ts
async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await findUserByToken(req.cookies.session);
    if (!user) return res.status(401).json({ error: "Sign in first" });
    req.user = user;
    next();
  } catch (error) {
    next(error); // to the error handler (automatic in Express 5)
  }
}

app.use("/api", authenticate);
app.use((err, req, res, next) => res.status(500).json({ error: "Something went wrong" })); // 4 args = error handler
```

### In plain words

Functions every request passes through on its way to the route: auth, logging, parsing. Each one either responds or calls `next()`. They can be async; Express 5 catches rejected promises for you.

### Go deeper

Order matters: middleware runs in the order it's registered, so body parsing goes before validation and auth before protected routes. Forgetting to call `next()` or to respond leaves the request hanging until it times out. This app's API uses exactly this: an `authenticate` middleware guards all of `/api` except sign-in and cron routes.

## How do you use Postman and API mocking?

> API & Tools: Postman, API Mocking

**Postman** (or Insomnia, Bruno, or `.http` files in the editor) lets you send requests by hand, save them in collections with environments (local, staging), and script tests on responses. It's useful for exploring and debugging an API.

**API mocking** lets the frontend work before the backend is ready, and makes tests reliable. **MSW** (Mock Service Worker) intercepts `fetch` at the network level, so the app code doesn't change; the same handlers work in the browser, in tests and in Storybook.

```ts
export const handlers = [
  http.get("/api/tasks", () => HttpResponse.json([{ id: "1", title: "Water the plants", done: false }])),
  http.post("/api/tasks", () => new HttpResponse(null, { status: 500 })), // test the error state
];
```

### In plain words

Postman for poking at endpoints by hand and saving requests. MSW for faking the API in the browser, tests and Storybook, so the frontend doesn't wait for the backend and you can easily test the error states.

### Go deeper

Generate mocks and types from the contract (OpenAPI or a shared zod schema), so mocks don't drift from the real API. Contract tests (Pact) check that both sides still agree.

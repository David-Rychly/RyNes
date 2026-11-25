## Build a stopwatch (start, stop, reset)

> Build a Stopwatch → Start, Stop, Reset + live timer

Store **timestamps**, not a counter you increment: intervals drift and pause in background tabs. Elapsed time = time saved from earlier runs + (now − when this run started).

```tsx
function Stopwatch() {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [saved, setSaved] = useState(0); // ms from previous runs
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    if (startedAt === null) return;
    let frame = requestAnimationFrame(function tick() {
      setNow(performance.now());
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [startedAt]);

  const elapsed = saved + (startedAt === null ? 0 : now - startedAt);
  const start = () => { const t = performance.now(); setNow(t); setStartedAt(t); };
  const stop = () => { setSaved(elapsed); setStartedAt(null); };
  const reset = () => { setSaved(0); setStartedAt(null); };

  return (
    <div>
      <time className="tabular-nums">{format(elapsed)}</time>
      {startedAt === null ? <button onClick={start}>Start</button> : <button onClick={stop}>Stop</button>}
      <button onClick={reset} disabled={elapsed === 0}>Reset</button>
    </div>
  );
}

const format = (ms: number) => {
  const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60, cs = Math.floor(ms / 10) % 100;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
};
```

### In plain words

Don't count ticks, because intervals drift. Store when it started and compute "now minus start" on every frame, plus whatever was saved before the last stop.

### Go deeper

Points interviewers look for: cleanup on unmount, no drift, tabular numbers so digits don't jump, and buttons that make sense in each state. Extensions: laps (store `elapsed` at each lap), keyboard shortcuts (Space to start or stop), persisting `startedAt` in localStorage so a reload keeps running, and a `role="timer"` live region that isn't announced every 10 ms.

## Build a to-do list

> Build a To-Do List → Vanilla JS / React
> Follow-up: How would you optimize unnecessary re-renders?

```tsx
type Todo = { id: string; title: string; done: boolean };

function todosReducer(todos: Todo[], action:
  | { type: "add"; title: string } | { type: "toggle"; id: string } | { type: "remove"; id: string }) {
  switch (action.type) {
    case "add": return [...todos, { id: crypto.randomUUID(), title: action.title, done: false }];
    case "toggle": return todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "remove": return todos.filter((t) => t.id !== action.id);
  }
}

export function TodoApp() {
  const [todos, dispatch] = useReducer(todosReducer, []);
  const [filter, setFilter] = useState<"all" | "open" | "done">("all");
  const visible = todos.filter((t) => filter === "all" || (filter === "done") === t.done);

  return (
    <section>
      <form action={(data) => {
        const title = String(data.get("title")).trim();
        if (title) dispatch({ type: "add", title });
      }}>
        <label htmlFor="title">New task</label>
        <input id="title" name="title" required />
        <button>Add</button>
      </form>
      <ul>
        {visible.map((t) => <TodoItem key={t.id} todo={t} dispatch={dispatch} />)}
      </ul>
      {todos.length === 0 && <p>Nothing to do yet.</p>}
    </section>
  );
}

const TodoItem = memo(function TodoItem({ todo, dispatch }: { todo: Todo; dispatch: Dispatch<any> }) {
  return (
    <li>
      <label>
        <input type="checkbox" checked={todo.done} onChange={() => dispatch({ type: "toggle", id: todo.id })} />
        {todo.title}
      </label>
      <button aria-label={`Delete ${todo.title}`} onClick={() => dispatch({ type: "remove", id: todo.id })}>×</button>
    </li>
  );
});
```

**Re-render optimisation**: `dispatch` from `useReducer` is stable, and unchanged todos keep the same object identity, so `memo(TodoItem)` re-renders only the item that changed. Stable `key`s (ids, not indexes) keep state with the right item. For thousands of items, virtualise the list.

### In plain words

A reducer for add, toggle and remove, stable ids for keys, and `memo` on the row, so ticking one task only re-renders that row.

### Go deeper

In vanilla JavaScript, use event delegation on the `<ul>` (one listener for every item) and update only the changed `<li>` instead of re-rendering the whole list with `innerHTML`, which also protects against XSS from task titles. Persist to localStorage, and talk about accessibility: real checkboxes, labels, and an accessible name for the delete button.

## Build a search autocomplete

> Build a: 🔹 Search Autocomplete

Requirements to cover: debounced requests, cancelling stale ones, caching, keyboard navigation, accessibility, and loading, empty and error states.

```tsx
function Autocomplete({ fetchSuggestions }: { fetchSuggestions: (q: string, signal: AbortSignal) => Promise<string[]> }) {
  const [text, setText] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const query = useDebounced(text.trim(), 250);
  const cache = useRef(new Map<string, string[]>());

  useEffect(() => {
    if (query.length < 2) return setItems([]);
    const cached = cache.current.get(query);
    if (cached) return setItems(cached);
    const controller = new AbortController();
    fetchSuggestions(query, controller.signal)
      .then((result) => { cache.current.set(query, result); setItems(result); setActive(-1); })
      .catch((e) => { if (e.name !== "AbortError") setItems([]); });
    return () => controller.abort();
  }, [query, fetchSuggestions]);

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") setActive((i) => Math.min(i + 1, items.length - 1));
    if (e.key === "ArrowUp") setActive((i) => Math.max(i - 1, 0));
    if (e.key === "Enter" && active >= 0) choose(items[active]);
    if (e.key === "Escape") setItems([]);
  }
  const choose = (value: string) => { setText(value); setItems([]); };

  return (
    <div className="relative">
      <input role="combobox" aria-expanded={items.length > 0} aria-controls="suggestions" aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `option-${active}` : undefined}
        value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />
      {items.length > 0 && (
        <ul id="suggestions" role="listbox">
          {items.map((item, i) => (
            <li key={item} id={`option-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); choose(item); }}>
              <Highlight text={item} query={query} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### In plain words

Debounce the input, cancel stale requests, cache results per query, support arrow keys and Enter, and use the combobox ARIA roles so screen readers get it.

### Go deeper

`onMouseDown` with `preventDefault` stops the input from losing focus (and closing the list) before the click registers. Discuss an LRU limit for the cache, highlighting the matched part safely (split strings, no `innerHTML`), announcing the result count in a live region, and server-side concerns: prefix indexes, rate limiting, and returning only the top 10.

## Build infinite scroll

> Build a: 🔹 Infinite Scroll

Load the next page when a **sentinel** element near the bottom comes into view, using `IntersectionObserver` rather than scroll events. Use **cursor** pagination so new items don't cause duplicates.

```tsx
function InfiniteList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useInfiniteQuery({
    queryKey: ["photos"],
    queryFn: ({ pageParam }) => getPhotos({ cursor: pageParam, limit: 20 }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage(); },
      { rootMargin: "400px" }, // start loading before the user reaches the end
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (status === "pending") return <ListSkeleton />;
  if (status === "error") return <ErrorState retry={fetchNextPage} />;
  return (
    <>
      <ul>{data.pages.flatMap((p) => p.items).map((photo) => <PhotoCard key={photo.id} photo={photo} />)}</ul>
      <div ref={sentinel} aria-hidden />
      {isFetchingNextPage && <Spinner label="Loading more" />}
      {!hasNextPage && <p>That's everything.</p>}
    </>
  );
}
```

### In plain words

Put a sentinel div at the bottom and watch it with an IntersectionObserver; when it shows up, load the next page. Use cursor pagination so you don't get duplicates.

### Go deeper

Problems to raise: the DOM grows without limit (virtualise after a few hundred items), keeping the scroll position on back navigation, footer content that can never be reached, and accessibility. Offer a "Load more" button as a fallback, and announce new content. Handle errors per page with a retry, not by losing the whole list.

## Build a reusable data table

> Build a: 🔹 Reusable Data Table

Design the **API** first: typed column definitions, with the data passed in, so the table knows nothing about the domain.

```tsx
type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
  align?: "left" | "right";
};

function DataTable<T>({ rows, columns, getRowId, empty = "Nothing here yet." }: {
  rows: T[]; columns: Column<T>[]; getRowId: (row: T) => string; empty?: string;
}) {
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort?.key);
    if (!col?.sortValue || !sort) return rows;
    const factor = sort.dir === "asc" ? 1 : -1;
    const value = col.sortValue;
    return [...rows].sort((a, b) => {
      const x = value(a), y = value(b);
      return x === y ? 0 : x > y ? factor : -factor; // 0 for ties keeps the sort stable
    });
  }, [rows, columns, sort]);

  return (
    <table>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} scope="col" aria-sort={sort?.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
              {c.sortValue ? (
                <button onClick={() => setSort((s) => ({ key: c.key, dir: s?.key === c.key && s.dir === "asc" ? "desc" : "asc" }))}>
                  {c.header}
                </button>
              ) : c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.length === 0 ? (
          <tr><td colSpan={columns.length}>{empty}</td></tr>
        ) : sorted.map((row) => (
          <tr key={getRowId(row)}>{columns.map((c) => <td key={c.key} align={c.align}>{c.cell(row)}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}
```

### In plain words

Make it generic: you pass rows and column definitions, each with a header, how to render the cell, and optionally how to sort. The table handles headings, sorting and the empty state.

### Go deeper

Next features: pagination or virtualisation for large data, server-side sorting and filtering (the table becomes *controlled*: `sort` and `onSortChange` as props), row selection, sticky headers, column resizing, and responsive layouts (cards on phones). In production, TanStack Table is a *headless* library: it handles the logic and you own the markup and styles.

## Build a modal / dialog system

> Build a: 🔹 Modal / Dialog System

Must-haves: render above everything (a portal or the native top layer), **trap focus** inside, close on Esc and on a backdrop click, **return focus** to the trigger, block page scroll, and label it for screen readers. The native `<dialog>` with `showModal()` gives most of this for free.

```tsx
function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) dialog.showModal(); // top layer, focus trap, inert page, Esc
    if (!open && dialog.open) dialog.close();     // focus returns to the opener
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <button onClick={onClose}>Close</button>
    </dialog>
  );
}
```

For a **system**, add a provider so any code can open a dialog imperatively and wait for an answer:

```tsx
const ok = await confirm({ title: "Delete this task?", confirmLabel: "Delete" });
if (ok) await deleteTask(id);
```

The provider keeps a stack of open dialogs (nested ones close top-first) and resolves each promise when its dialog closes.

### In plain words

The native `<dialog>` with `showModal()` gives you focus trapping, Escape and the top layer for free. Add a provider so any code can `await confirm(...)`.

### Go deeper

A backdrop click on `<dialog>` targets the dialog element itself, hence `e.target === e.currentTarget`. Put padding on an inner wrapper so clicks on the padding don't count as outside. Scroll locking: `body { overflow: hidden }` while open, keeping the scrollbar gutter (`scrollbar-gutter: stable`) to avoid layout shift. Radix and shadcn's `Dialog`, used in this app, handle all of this.

## Build a file upload with progress (and resumable uploads)

> Build a: 🔹 File Upload with Progress
> How resumable uploads work, chunking and retries

`fetch` doesn't report upload progress, so use `XMLHttpRequest` and its `upload.onprogress` event.

```ts
function upload(file: File, url: string, onProgress: (percent: number) => void, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`HTTP ${xhr.status}`)));
    xhr.onerror = () => reject(new TypeError("Network error"));
    signal?.addEventListener("abort", () => { xhr.abort(); reject(new DOMException("Aborted", "AbortError")); });
    xhr.send(file);
  });
}
```

The UI: drag-and-drop plus a file input, validate type and size **before** uploading, show a progress bar per file (`<progress value={percent} max={100}>`), allow cancel and retry, and limit concurrent uploads.

**Resumable uploads** for large files:

1. **Chunk** the file with `file.slice(start, end)` (for example 5 MB pieces).
2. Start an upload session; the server returns an id.
3. Upload chunks with their index (or byte range), a few in parallel, **retrying failed chunks** with backoff.
4. If the connection drops or the tab reloads, ask the server which chunks it already has and send only the missing ones. Keep the session id in IndexedDB, keyed by the file's name, size and `lastModified`.
5. Finish: the server assembles the chunks and verifies a checksum.

### In plain words

`fetch` can't report upload progress, so use `XMLHttpRequest`. For big files, slice them into chunks, upload chunk by chunk, and after a dropped connection ask the server which chunks it already has.

### Go deeper

Existing protocols: **tus** (an open resumable-upload protocol), S3 **multipart upload** with pre-signed URLs per part (upload straight to storage, not through your API), and Google's resumable uploads. Hash chunks in a Web Worker so the UI stays smooth on big files.

## Build a complete frontend app that consumes an API

> Build a complete frontend application that consumes APIs, manages state, and is fully responsive.

Time-box it and show judgement, not every feature:

1. **Clarify scope** and pick a stack you're fast in (Vite or Next.js with TypeScript).
2. **Structure by feature**, with an API layer (typed client, response validation) separate from the UI.
3. **Data**: a query library for server state (caching, loading and error states, retries); local state for UI; the URL for filters and pagination.
4. **Every screen has three states**: loading (skeletons), empty, and error with a retry.
5. **Responsive**, mobile-first layout with Grid and Flexbox, and **accessible**: semantic HTML, labels, keyboard support, focus states.
6. **Quality**: a few meaningful tests (an integration test for the main flow), linting, a README covering decisions and what you'd do next.

### In plain words

Show judgement, not feature count: a clean feature-based structure, a typed API layer, loading, empty and error on every screen, responsive and keyboard-friendly, a couple of real tests, and a README with the trade-offs.

### Go deeper

In a take-home, reviewers read the README and the git history first: small, well-named commits, and a short "trade-offs and next steps" section. Deploy it (Vercel, Netlify) so they can click through it. Leaving out features deliberately, and saying so, is better than half-building everything.

## When should you use Redux, and when local state?

> Can you tell me in which scenarios we should use Redux and in which scenarios we should use state management?
> My application is very complex. Where should I use Redux and where should I use states?
> What is global updation?
> What does Redux do?
> State Management (React topics list)

Ask what kind of state it is:

- **UI state used by one component or a small subtree** (an open dropdown, form input, a selected tab): `useState` / `useReducer`, lifted up only as far as needed.
- **Server data** (products, the user's orders): a server-state cache like TanStack Query, or Server Components. Not Redux.
- **Client state shared across distant parts of the app that changes often** (a cart, a multi-step editor, undo history): a global store such as Redux Toolkit or Zustand.
- **Rarely changing app-wide values** (theme, signed-in user, locale): Context.

"Global update" means one action changes state that many unrelated components read, and they all update. That's what a store is for: one source of truth, changes through actions, and components subscribe to just the slice they need.

### In plain words

Ask who needs the data. One component or a small subtree: `useState`. Server data: React Query or Server Components. Client state lots of distant components read and change, like a cart: a store such as Redux or Zustand.

### Go deeper

Redux's real value is predictability: every change is an action, state changes only in pure reducers, and DevTools let you time-travel and replay. The cost is ceremony. Redux Toolkit (`createSlice`, RTK Query) removes most of it. In interviews, say "it depends on the type of state", then give the split above.

## In a shopping cart, what goes into Redux and what stays local?

> Shopping cart is there, so we will use Redux?
> If I want to delete something from the shopping cart?
> And why is it so?
> So don't you think the quantity will be added back into the main supply as well?
> In an e-commerce website, I am ordering a phone. First I have added it, then I have applied some card offers, then I have deleted it. What all would be used in your component section?
> For adding, we will use Redux?
> Then I have applied the card?
> Do I need to store the offer globally when I applied for cards?

- **Cart items**: global (Redux slice or a store), because the header badge, cart page and checkout all read them. Add and remove are actions: `addItem`, `removeItem`, `applyOffer`.
- **Stock (the "main supply")**: it lives on the **server**, not in the cart. Removing an item from the cart doesn't change stock in Redux. If stock is reserved when you add to the cart, the remove action calls the API to release it, and the product data is refetched or invalidated.
- **The applied card offer**: it affects the total on the cart and checkout pages, so keep it with the cart state (often validated by the server, which returns the discounted price). When the phone is removed, remove offers that no longer apply, ideally as derived state (recompute eligibility from the items) rather than a separate flag you have to keep in sync.
- **Temporary UI** (the offer modal is open, the coupon text being typed): local state.

```ts
const cart = createSlice({
  name: "cart",
  initialState: { items: [] as CartItem[], offerCode: null as string | null },
  reducers: {
    addItem: (s, a: PayloadAction<CartItem>) => { s.items.push(a.payload); },
    removeItem: (s, a: PayloadAction<string>) => {
      s.items = s.items.filter((i) => i.id !== a.payload);
      if (s.items.length === 0) s.offerCode = null;
    },
    applyOffer: (s, a: PayloadAction<string>) => { s.offerCode = a.payload; },
  },
});
```

### In plain words

Cart items go global, because the header badge, cart page and checkout all show them. Stock lives on the server, so removing an item calls the API instead of "adding it back" in Redux. Whether the offer modal is open stays local. Derive discounts from the items rather than storing a separate flag.

### Go deeper

Derive totals and discounts with selectors (`createSelector`) instead of storing them. Persist the cart (localStorage, or the server for signed-in users) so a reload keeps it. The server is the final authority on price and stock at checkout.

## How does Redux compare with props? Can props replace Redux?

> What is the difference if we compare Redux with props?
> Can we use props in place of Redux?

Props pass data one level down, explicitly. For state used by deeply nested or distant components, you'd have to pass it through every component in between ("prop drilling"). Redux lets any component read the store directly and dispatch changes. So yes, props can replace Redux in small apps, and explicit props are often clearer. Use a store when drilling becomes painful or many places update the same data.

### In plain words

Props pass data one level at a time, which gets painful when it has to go through five components that don't care (prop drilling). Redux lets any component read the store directly. In a small app, props are totally fine and often clearer.

### Go deeper

Before reaching for global state, try composition: pass components as `children` or as props, so the data skips the middle layers without a store.

## What is the Context API, and does it store state?

> Do you know the concept of Context API?
> What does it do?
> Does the Context API store the state?
> So it is not a two-way communication?
> How do you implement context API for global state management?

Context passes a value through the tree without props. It's a **delivery mechanism, not state management**: the state still lives in a component (`useState` / `useReducer` in the provider), and Context just makes it available below. It's one-way, from provider to consumers. To let children change it, you put the setter or `dispatch` into the value too.

```tsx
const CartContext = createContext<{ items: Item[]; dispatch: Dispatch<Action> } | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const value = useMemo(() => ({ items, dispatch }), [items]);
  return <CartContext value={value}>{children}</CartContext>;
}

function useCart() {
  const ctx = use(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
```

### In plain words

No, Context only delivers a value down the tree. The state still lives in a component's `useState` or `useReducer`. If children need to change it, you pass the setter through the context too.
## Context or Redux? Why can Context be a problem in large apps?

> What would be better? We use it using Redux or a Context API?
> Any specific reason for the same?
> Context API vs Redux?
> Why can Context become problematic in large applications?
> Why does Context cause re-renders?
> How does Redux avoid unnecessary component re-renders?

When a context's value changes, **every** component that reads it re-renders, even if it only uses one field that didn't change. There are no selectors. A new object as the value on each provider render re-renders all consumers every time.

Redux (via `useSelector`) subscribes each component to the store and re-renders it only when **its selected value** changes (compared with `===`). So for frequently changing, widely shared state, Redux or Zustand scale better. For rarely changing values (theme, user), Context is perfect and needs no library.

### In plain words

When a context value changes, every consumer re-renders, even ones that only use a field that didn't change. Redux's `useSelector` re-renders a component only when its own slice changes. So: Context for rarely changing stuff like theme or user, a store for busy shared state.

### Go deeper

Ways to make Context cheaper: split it into several contexts (state vs dispatch, one per concern), memoise the value, and keep providers low in the tree. `useSyncExternalStore` lets you build a tiny store with selectors, which is how Zustand works.

## Explain Redux architecture at a high level.

> Explain Redux architecture at a high level.

One **store** holds the state tree. The UI **dispatches actions** (plain objects describing what happened). **Reducers**, pure functions `(state, action) => newState`, compute the next state. Subscribed components re-render with the new state. Side effects (API calls) go in **middleware**: thunks, RTK Query, sagas.

```text
UI ─dispatch(action)─▶ middleware ─▶ reducers ─▶ new state ─▶ subscribed UI
```

### In plain words

One store. Components dispatch actions describing what happened, pure reducers compute the new state, and subscribed components re-render. Async work goes in thunks or RTK Query.

### Go deeper

The one-way flow and immutability make changes traceable and testable. Redux Toolkit uses Immer, so reducers can "mutate" a draft safely. Normalise collections (`{ ids, entities }`, `createEntityAdapter`) so updating one item doesn't copy big arrays.

## When would you choose React Query over Redux?

> When would you choose React Query over Redux?

When the state is **server data**. React Query (TanStack Query) handles caching, deduplication, background refetching, retries, pagination, invalidation after mutations and loading or error states, all of which you'd write by hand in Redux. Keep Redux (or nothing) for genuine client state. Many apps that used Redux only for API data can drop it.

```tsx
const { data, isPending, error } = useQuery({
  queryKey: ["tasks", memberId],
  queryFn: () => getTasks(memberId),
  staleTime: 60_000,
});

const mutation = useMutation({
  mutationFn: completeTask,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
});
```

### In plain words

Whenever it's server data. React Query gives you caching, deduping, refetching, retries and loading or error states for free, all things you'd hand-roll in Redux. Keep Redux for state that only lives in the browser.

### Go deeper

RTK Query is the Redux-native equivalent if you already use Redux. In Next.js App Router, Server Components plus server actions with `revalidatePath`/`updateTag` cover much of what React Query did for reads.

## How do you manage state without external libraries?

> How do you handle state management without external libraries?

In React: `useState` and `useReducer` for local state, lifting state up, Context for sharing, and `useSyncExternalStore` for a small custom store. In vanilla JavaScript: a store object with `getState`, `setState` and `subscribe` (the observer pattern), plus the URL for state that should survive reloads and be shareable (filters, tabs).

```ts
function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    setState(update: (s: T) => T) { state = update(state); listeners.forEach((l) => l()); },
    subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); },
  };
}

const store = createStore({ count: 0 });
const useCount = () => useSyncExternalStore(store.subscribe, () => store.getState().count);
```

### In plain words

`useState`, lifting state up, and Context get you surprisingly far. If you need a tiny global store, `useSyncExternalStore` plus a few lines does it.
## How do you prevent a slow, older response from overwriting newer results?

> Two API requests are fired: Request A → slow, Request B → fast, but A returns after B. How would you prevent stale data from overwriting the latest result?
> Search API race conditions: user types "React", then "Redux". The Redux request finishes first, but the React response arrives later and overwrites the results. How do you prevent stale responses?
> Race conditions

Make sure only the **latest** request can update the state. Either cancel the older request with `AbortController`, or ignore its result with a flag or request id.

```tsx
useEffect(() => {
  const controller = new AbortController();
  fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
    .then((r) => r.json())
    .then(setResults)
    .catch((e) => { if (e.name !== "AbortError") setError(e); });
  return () => controller.abort(); // a new query aborts the old request
}, [query]);
```

Without abort support, use a flag: `let ignore = false; … if (!ignore) setResults(data); return () => { ignore = true; }`.

### In plain words

Classic search race: an old slow request lands after the new one and overwrites it. Abort the previous request in the effect cleanup, or ignore responses that aren't for the latest query.

### Go deeper

React Query avoids this by keying the cache by query (`["search", query]`): an old response lands in the old key and never shows for the new one. Combine it with debouncing so you send fewer requests in the first place.

## Your page makes the same API call 3 times. How do you find and fix it?

> Your React page makes the same API call 3 times. How would you find the reason and fix it?
> Duplicate API requests: a component mounts, triggers an API call, gets unmounted and mounted again. How do you prevent unnecessary requests and handle cleanup?
> 7️⃣ API re-renders

Find it: open the Network tab and look at the *Initiator* column to see which component started each call, and use React DevTools to see which components mount and re-render. Usual causes:

1. **Strict Mode in development** mounts, unmounts and re-mounts once, so effects run twice. That's intended; make the effect safe (abort in cleanup) and it's fine in production.
2. **Unstable dependencies**: an object or function in the effect's deps is new on every render, so the effect re-runs.
3. **The same data fetched by several components**, each with its own effect.
4. A parent re-mounting the component (a changing `key`, a conditional that flips).

Fix: stable dependencies (primitives, or `useMemo`), fetch once higher up, and above all a cache that **deduplicates** in-flight requests: React Query, SWR, or Server Components with the request cached.

### In plain words

Check the Network tab's Initiator column to see who's calling. Usual suspects: Strict Mode running effects twice in dev, an object or function in the deps that's new every render, or several components fetching the same thing. Fix with stable deps, or a query library that dedupes.

### Go deeper

Fetching in `useEffect` has more problems than duplicates: waterfalls, no caching, race conditions. Prefer framework loaders, Server Components or a query library, and keep effects for syncing with external systems.

## How do you optimise a search input that calls the API on every keystroke?

> You have a search input that calls an API on every keystroke. How would you optimize it?
> Debounced Search (machine coding)

1. **Debounce** the query (wait ~300 ms after the last keystroke).
2. Skip empty or very short queries.
3. **Cancel** or ignore stale requests (see the race-condition question).
4. **Cache** results per query, so typing back to a previous term is instant.
5. Keep the input responsive: the input value updates immediately, only the request is delayed.

```tsx
function useDebounced<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function Search() {
  const [text, setText] = useState("");
  const query = useDebounced(text.trim());
  const { data } = useQuery({ queryKey: ["search", query], queryFn: ({ signal }) => search(query, signal), enabled: query.length >= 2 });
  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}
```

### In plain words

Debounce the query so you search about 300 ms after they stop typing, skip tiny queries, and cancel stale requests. The input itself stays instant; only the fetch waits.
## How do you keep the UI consistent when a user changes a setting quickly?

> Out-of-order mutations: a user rapidly changes a setting. Two API updates are sent, but the older request finishes last. How do you keep the UI and server state consistent?

Options, from simplest:

- **Serialise** updates: send the next one only after the previous finishes, or only the latest pending value (a queue per setting).
- **Debounce** fast toggles so only the final value is sent.
- **Version** each update (a counter or timestamp) and let the server reject older ones, or let the client ignore responses older than the latest sent.
- After the last mutation settles, **refetch** the server state as the source of truth.

```ts
let latest = 0;
async function saveVolume(value: number) {
  const version = ++latest;
  setVolume(value);                       // optimistic
  const saved = await api.saveVolume(value, version);
  if (version === latest) setVolume(saved); // ignore answers to older requests
}
```

### In plain words

Fast toggles fire several requests that can come back out of order. Either send only the last value (debounce), queue them, or tag each with a version and ignore older replies.

### Go deeper

React Query's `useMutation` with a `scope` id runs mutations in the same scope one after another. Server-side, optimistic concurrency (an `If-Match` ETag or a `version` column) stops older writes from overwriting newer ones.

## How do you cancel work when the user navigates away mid-request?

> Unmount during async operations: a user navigates away while an API request is still running. How do you cancel unnecessary work and avoid applying stale results?
> AbortController for in-flight fetches

Pass an `AbortSignal` to the request and abort it in the effect's cleanup. Aborted fetches reject with `AbortError`, which you ignore. Also clear timers and unsubscribe in cleanup.

```tsx
useEffect(() => {
  const controller = new AbortController();
  loadReport(id, controller.signal).then(setReport).catch((e) => {
    if (e.name !== "AbortError") setError(e);
  });
  return () => controller.abort();
}, [id]);
```

### In plain words

Abort it in the effect cleanup. The fetch rejects with `AbortError`, which you just ignore.

### Go deeper

One signal can cancel several things: pass it to many fetches, or combine signals with `AbortSignal.any([userSignal, AbortSignal.timeout(5000)])`. Aborting only stops the client from waiting; the server may still finish the work, so mutations need idempotency or a server-side cancel.

## How do you handle API calls and errors in React?

> How do you implement API calls and error handling in React?
> What should the frontend do when an API returns no data?
> API handling (React topics list)
> What HTTP status codes/errors do you handle?

Wrap API access in one client (base URL, auth header, JSON parsing, turning non-2xx responses into typed errors), and use it through a query library or server-side data loading. Every view that loads data has three states: **loading** (a skeleton in the shape of the content), **empty** (a helpful message, maybe an action) and **error** (what failed and a retry), sized to the part that failed.

Status codes worth handling:

- `400`/`422`: show validation errors next to the fields.
- `401`: send the user to sign in (or refresh the token).
- `403`: "you don't have access".
- `404`: a not-found state.
- `409`: a conflict; reload and retry.
- `429` and `5xx`: retry with backoff, then show an error.

"No data" is a valid result, not an error: show the empty state (`[]` or `204`), and validate the response shape (zod) so a broken payload fails loudly instead of rendering `undefined`.

### In plain words

One API client that throws on non-2xx, and every view handles three states: loading, empty and error. React differently by status: 401 means sign in, 422 means show field errors, 5xx means offer a retry.
## How do you do optimistic UI updates with rollback?

> Optimistic UI updates and rollback mechanisms

Update the UI **before** the server confirms, so the app feels instant. Remember the previous state, and if the request fails, restore it and tell the user.

```tsx
const [optimisticTasks, addOptimistic] = useOptimistic(tasks, (list, done: string) =>
  list.map((t) => (t.id === done ? { ...t, done: true } : t)),
);

// Called from a form action or inside startTransition: useOptimistic only works in a transition.
async function complete(id: string) {
  addOptimistic(id);         // shown immediately
  await completeTask(id);    // server action; when it ends, React drops the optimistic state
}                            // and shows `tasks`, so a failed save falls back to the old value
```

With React Query: `onMutate` saves a snapshot and sets the new data, `onError` restores the snapshot, and `onSettled` refetches.

### In plain words

Update the UI immediately as if the save worked, keep the old value, and put it back if the request fails. React 19's `useOptimistic` or React Query's `onMutate`/`onError` handle the bookkeeping.

### Go deeper

Use optimistic updates for likely-to-succeed, easy-to-undo actions (likes, toggles, reordering), not for payments. Handle out-of-order responses (see "change a setting quickly"), and make the server the final word with a refetch after settling.

## How do you handle real-time updates efficiently? WebSockets or SSE?

> How do you handle real-time updates in a React application efficiently?
> WebSockets vs. Server-Sent Events (SSE).

- **SSE** (`EventSource`): server → client only, over plain HTTP, with automatic reconnect. Great for notifications, live prices and feeds.
- **WebSockets**: two-way and low-latency. Needed for chat, collaboration and games.
- **Polling**: simplest; fine when updates every 30 s are enough.

Keep one connection per app (in a provider or store), not one per component. Apply updates to the cache (`queryClient.setQueryData`) or a store so only affected components re-render, batch bursts of messages, and reconnect with backoff, then resync (refetch) after a reconnect because you may have missed events.

```ts
const source = new EventSource("/api/prices/stream");
source.onmessage = (e) => {
  const price = JSON.parse(e.data);
  queryClient.setQueryData(["prices"], (old: Price[] = []) => upsert(old, price));
};
```

### In plain words

SSE when only the server talks (notifications, live prices), WebSockets when both sides talk (chat, collaboration), polling if every 30 seconds is fine. Keep one connection for the app and write updates into your cache so only affected components re-render.

### Go deeper

For high-frequency data (tickers), throttle rendering to animation frames and virtualise lists. Through proxies and load balancers, WebSockets need sticky sessions or a pub/sub backplane (Redis) to fan out across servers. SSE over HTTP/2 avoids the old six-connections-per-domain limit.

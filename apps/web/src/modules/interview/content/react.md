## When does a React component re-render?

> When does a React component re-render?
> "Why is this React component re-rendering?"
> A component is re-rendering even though its props haven't changed. How would you debug it?

A component re-renders when:

1. its own state changes (`useState`, `useReducer`),
2. its **parent re-renders**, even if the props are the same (unless it's wrapped in `memo`),
3. a context it reads changes,
4. a hook it uses (an external store, a library hook) triggers an update.

"Props didn't change" is usually case 2: React doesn't compare props by default. To debug, turn on **"Highlight updates"** and use the **Profiler** in React DevTools, which shows *why* each component rendered ("parent rendered", "hook 2 changed", "context changed"). Then look for new object or function props created on every render, and for context values that are new objects each time.

### In plain words

When its state changes, when its parent re-renders, or when a context it reads changes. The surprise is the parent one: children re-render even if their props didn't change, unless they're wrapped in `memo`. Turn on "Highlight updates" in React DevTools and you'll see it.

### Go deeper

Rendering isn't the same as updating the DOM: React re-runs the component, diffs the result and touches the DOM only where something changed. Re-renders are a problem only when they're expensive or very frequent. Measure before you optimise.

## How do you prevent unnecessary re-renders?

> How can you prevent unnecessary re-renders?
> Build a To-Do List → Follow-up: How would you optimize unnecessary re-renders?
> How do you manage state in a complex app to avoid unnecessary re-renders?

In order of preference:

1. **Keep state local.** Move state down to the component that uses it, so fewer components re-render.
2. **Pass children instead of rendering them.** Content passed as `children` from above doesn't re-render when the wrapper's state changes.
3. **`memo`** a child that is expensive, plus stable props: `useCallback` for handlers, `useMemo` for objects and arrays.
4. **Split contexts**, or use a store with selectors (Redux, Zustand), so components subscribe only to what they read.
5. Give list items **stable keys**.

```tsx
const TodoItem = memo(function TodoItem({ todo, onToggle }: Props) {
  return <li onClick={() => onToggle(todo.id)}>{todo.title}</li>;
});

function TodoList({ initialTodos }: { initialTodos: Todo[] }) {
  const [todos, setTodos] = useState(initialTodos);
  const onToggle = useCallback((id: string) => {
    setTodos((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []); // stable thanks to the updater function
  return <ul>{todos.map((t) => <TodoItem key={t.id} todo={t} onToggle={onToggle} />)}</ul>;
}
```

### In plain words

First, keep state as low as possible, so fewer components care when it changes. Then, for expensive children, `memo` plus stable props. Don't sprinkle `useMemo` everywhere "just in case".

### Go deeper

React Compiler (stable since late 2025, works with React 17+) memoises components and values automatically, which makes most manual `useMemo`/`useCallback` unnecessary. It's worth saying in an interview that you know it, and that it still needs code to follow the Rules of React (pure render, no mutation).

## What is the virtual DOM and how does it help?

> Explain the virtual DOM in React and how it improves performance.
> Then they asked me about the Event loop and Virtual DOM.

The virtual DOM is the tree of plain objects your components return. On an update, React builds a new tree, compares it with the previous one (*reconciliation*) and applies the smallest set of real DOM changes in one batch. Real DOM operations, and the layout they trigger, are the expensive part, so React does as few as possible, and you write UI declaratively instead of patching the DOM by hand.

### In plain words

React renders your components into plain objects first, diffs them against the previous ones, and only then touches the real DOM where something actually changed. You just describe what the screen should look like, and React works out the minimal update.

### Go deeper

- The diff is O(n) thanks to two heuristics: elements of a different type replace the whole subtree, and `key`s identify children in a list.
- The virtual DOM isn't free; a hand-written DOM update can be faster. Its value is predictable, *good enough* performance with a simple model. Svelte and Solid skip it and compile to direct DOM updates.
- Fiber (React 16+) splits rendering into interruptible units of work, which is what makes concurrent features like `useTransition` possible.

## What is the difference between props and state?

> Explain the difference between props and state in React.
> Can you please explain props?
> What is a state?

**Props** are inputs a parent passes to a component: read-only to the child. **State** is data a component owns and changes over time with `useState` or `useReducer`; changing it re-renders the component. A parent's state often becomes a child's props.

```tsx
function Counter({ step }: { step: number }) {   // step: a prop
  const [count, setCount] = useState(0);         // count: state
  return <button onClick={() => setCount((c) => c + step)}>{count}</button>;
}
```

### In plain words

Props come in from the parent and are read-only. State is the component's own memory, and changing it re-renders the component.
## When do you use useState, and when useReducer?

> How do you manage state in React using useState and useReducer?

`useState` is for independent, simple values: a toggle, an input, a number. `useReducer` is for state with **several related fields or transitions**, where the next state depends on the previous one in different ways: a form with steps, a cart, data with loading and error. The reducer keeps all update logic in one pure, testable function, and `dispatch` is stable, so it's easy to pass down.

```tsx
type State = { status: "idle" | "loading" | "error" | "done"; data: Task[]; error?: string };
type Action = { type: "start" } | { type: "success"; data: Task[] } | { type: "failure"; error: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "start": return { ...state, status: "loading", error: undefined };
    case "success": return { status: "done", data: action.data };
    case "failure": return { ...state, status: "error", error: action.error };
  }
}

const [state, dispatch] = useReducer(reducer, { status: "idle", data: [] });
```

### In plain words

`useState` for simple, independent values. `useReducer` once you have several pieces of state that change together, so all the update logic lives in one place.

### Go deeper

A rule of thumb: when you call several setters together in one handler, or when one state can't be updated without reading another, switch to a reducer. Modelling a single `status` instead of separate `isLoading`/`isError` booleans makes impossible states (loading *and* error) impossible.

## What is the difference between class and function components?

> Explain the difference between class components and functional components.
> Components (React topics list)

Class components extend `React.Component`, keep state in `this.state` and use lifecycle methods (`componentDidMount`, `componentDidUpdate`, `componentWillUnmount`). Function components are plain functions that use hooks for state and effects. Function components are the standard now: less code, logic reusable through custom hooks, and no `this` binding problems.

### In plain words

Classes are the old style, with `this.state` and lifecycle methods. Functions with hooks do the same with less code and are what everyone writes now. Error boundaries are about the only thing you still need a class for.

### Go deeper

Classes are still the only way to write an error boundary yourself (`componentDidCatch`, `getDerivedStateFromError`), though libraries like `react-error-boundary` wrap that. A function component captures the props and state of its render; a class reads `this.props` at call time, which can show *newer* values in async callbacks.

## What are hooks, and how do you write a custom hook?

> What are React hooks and how do you create custom hooks?
> React Hooks and rendering-related concepts
> Hooks (React topics list)

Hooks are functions that let function components use React features: `useState`, `useEffect`, `useRef`, `useContext`, `useMemo` and more. A custom hook is a function whose name starts with `use` and that calls other hooks, so you can share stateful logic (not state) between components.

```tsx
function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}
```

Rules: call hooks only at the top level (not in conditions or loops) and only from components or other hooks, because React matches them by call order.

### In plain words

Hooks give function components state and effects. A custom hook is just a function starting with `use` that bundles some hooks, so you can reuse the logic.

### Go deeper

For subscribing to an external source like this, `useSyncExternalStore` is the correct tool: it avoids tearing in concurrent rendering and handles SSR through `getServerSnapshot`.

## How would you implement a custom hook pattern in vanilla JavaScript?

> How would you implement a custom hook pattern in vanilla JavaScript?

A hook is reusable stateful logic in a function. Without React you get the same with a closure that holds state and notifies subscribers.

```js
function createState(initial) {
  let value = initial;
  const listeners = new Set();
  return {
    get: () => value,
    set(next) {
      value = typeof next === "function" ? next(value) : next;
      listeners.forEach((fn) => fn(value));
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

const counter = createState(0);
counter.subscribe((v) => (label.textContent = v));
button.onclick = () => counter.set((c) => c + 1);
```

### In plain words

No React, so you build the reactive bit yourself: a value, a setter, and a list of subscribers that get notified on change.

### Go deeper

React's real hooks are stored in a list on the component's fiber and matched by call order, which is why the "top level only" rule exists. You can mimic that with an array and an index reset before each render.

## What happens when you call setState, and why does setCount(count + 1) three times add only 1?

> What happens internally when you call setState in React?
> Why does this happen? `setCount(count + 1)` three times. What will the final value be and why?

`setState` doesn't change the variable right away. It queues an update and schedules a re-render. React **batches** updates from the same event into one render. During that event, `count` is the value from the current render, a constant, so all three calls queue "set to 0 + 1" and the final value is **1**.

```tsx
setCount(count + 1);
setCount(count + 1);
setCount(count + 1); // count goes 0 → 1

setCount((c) => c + 1);
setCount((c) => c + 1);
setCount((c) => c + 1); // 0 → 3: each updater gets the previous result
```

Use the updater form whenever the new value depends on the old one.

### In plain words

`setState` doesn't change `count` right away. It schedules a re-render, and all three calls read the same old `count`. Use the updater function when the new value depends on the old one.

### Go deeper

Internally the update goes into a queue on the component's fiber. React schedules work at a priority (an input event is urgent, a transition is not), re-renders the component, which processes the queued updates in order, reconciles, and commits to the DOM. Since React 18, batching also applies in timeouts, promises and native handlers. If the new state is `Object.is`-equal to the old, React can skip the re-render.

## What is the difference between useMemo, useCallback and React.memo?

> What's the difference between useMemo vs useCallback vs React.memo?
> "What is useMemo?"
> "When would you use useMemo, and when would you avoid it?"

- `useMemo(() => compute(a), [a])` caches a **value** between renders.
- `useCallback(fn, [a])` caches a **function** (it's `useMemo(() => fn, deps)`).
- `memo(Component)` caches a **component's render**: it skips re-rendering when props are shallow-equal.

`useCallback` and `useMemo` for props only help when the child is wrapped in `memo`, or when the value is an effect dependency.

**Use** `useMemo` for expensive calculations (filtering or sorting thousands of rows), for stable objects passed to memoised children or used as effect dependencies, and for context values. **Avoid** it for cheap calculations: memoisation has its own cost (comparing deps, keeping memory) and adds noise.

### In plain words

`useMemo` caches a value, `useCallback` caches a function, and `memo` skips re-rendering a component when its props are the same. `useCallback` alone does nothing useful unless the child is wrapped in `memo`.

### Go deeper

Memoisation is a performance hint, not a guarantee: React may throw the cache away. Never rely on it for correctness. With React Compiler, most of this happens automatically.

## Why should you avoid the array index as a key?

> Why should we avoid using the array index as a React key?

Keys tell React which item is which between renders. With the index as the key, inserting, removing or reordering items makes React match the wrong items: state (input text, checkboxes, focus) stays with the *position* instead of moving with the item, and React re-renders more than it needs to.

```tsx
{todos.map((todo, i) => <TodoRow key={i} todo={todo} />)}       // bug if you can delete or sort
{todos.map((todo) => <TodoRow key={todo.id} todo={todo} />)}     // stable identity
```

The index is fine only for a static list that never reorders and has no item state.

### In plain words

Keys are how React tracks which item is which. With the index, deleting or reordering items shifts everything, and state like a checked box sticks to the wrong row. Use an id.

### Go deeper

Changing a key on purpose is a handy reset: `<Form key={userId} />` throws away the form's state when the user changes.

## What is the difference between useEffect and useLayoutEffect?

> Difference between useEffect and useLayoutEffect
> What is the difference between useEffect and useLayoutEffect?
> React: useEffect vs useLayoutEffect, a tooltip that appears in the wrong position, then jumps

Both run after React updates the DOM. `useEffect` runs **after the browser paints**, so it doesn't block the screen. `useLayoutEffect` runs **before paint**, synchronously, so you can measure the DOM and adjust it without the user seeing a flicker.

```tsx
function Tooltip({ anchor }: { anchor: HTMLElement }) {
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);

  useLayoutEffect(() => {
    const height = ref.current!.getBoundingClientRect().height;
    setTop(anchor.getBoundingClientRect().top - height); // applied before the first paint
  }, [anchor]);

  return <div ref={ref} style={{ top }} className="tooltip" />;
}
```

Use `useEffect` for data fetching, subscriptions and syncing with external systems; use `useLayoutEffect` only for measuring and layout that must happen before paint.

### In plain words

`useEffect` runs after the browser has painted. `useLayoutEffect` runs before the paint, so you can measure the DOM and fix things up without a visible jump. Default to `useEffect`.

### Go deeper

`useLayoutEffect` blocks painting, so slow work there hurts responsiveness. It doesn't run on the server (React warns about it in SSR). Effects caused by a user interaction may also run before paint; the reliable difference is that layout effects *always* finish before the browser paints.

## When does a useEffect cleanup run?

> "When does a useEffect cleanup function run?" "Only on unmount" is an incomplete answer.

The cleanup runs **before the effect runs again** (whenever a dependency changed), using the previous render's values, **and** on unmount. In development, Strict Mode also mounts, cleans up and re-mounts every component once to show missing cleanups.

```tsx
useEffect(() => {
  const socket = connect(roomId);
  return () => socket.disconnect(); // when roomId changes, and on unmount
}, [roomId]);
```

### In plain words

Not just on unmount: also before the effect runs again because a dependency changed. So switching rooms disconnects from the old one before connecting to the new.

### Go deeper

Think of an effect as *synchronising* with something for as long as its dependencies are the same, not as a lifecycle event. If an effect needs no cleanup and runs after every render, ask whether it should be an effect at all: derived values belong in render, and responses to user actions belong in event handlers.

## How do you get the previous props or state? Why useRef instead of useState?

> How do you compare previous and current prop values in a functional component?
> Why use useRef instead of useState?
> Can useState be used to track the previous value?
> Why can using state for this purpose cause unnecessary re-renders?

A ref holds a mutable value that survives renders **without** causing one. That's what "previous value" needs: remember it, but don't re-render because of it.

```tsx
function usePrevious<T>(value: T) {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => {
    ref.current = value; // runs after render, so during render ref still holds the old value
  });
  return ref.current;
}
```

With `useState` you'd set the previous value in an effect, which triggers **another render** on every change. You *can* do it with state during render (store the previous value, compare it, update it) and React allows that pattern. But a ref is simpler when you only need the value, not a re-render.

### In plain words

Stash it in a ref. Refs survive re-renders but don't cause them, which is exactly what "remember the old value" needs. With state you'd trigger an extra render each time.

### Go deeper

Reading or writing `ref.current` *during* render is discouraged in concurrent React, because a render can be thrown away. The docs suggest the state-during-render pattern for derived "it changed" logic. Use refs for DOM nodes, timers, and values only read in effects and handlers.

## What is a stale closure, and how do you fix it?

> Stale closures: an interval inside useEffect keeps reading the initial state instead of the latest value. Why does this happen, and when would you use a functional state update or useRef?

Each render's functions close over *that render's* state. An effect with `[]` captures the state from the first render forever, so the interval always sees `0`.

```tsx
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000); // count is always 0 → stuck at 1
  return () => clearInterval(id);
}, []);

// Fix 1: updater, no need to read the current value
setInterval(() => setCount((c) => c + 1), 1000);

// Fix 2: ref, when you need to *read* the latest value (e.g. to send it somewhere)
const latest = useRef(count);
latest.current = count;
setInterval(() => send(latest.current), 1000);
```

Adding `count` to the dependencies also works, but restarts the interval on every change.

### In plain words

An effect with `[]` captures the state from the first render forever, so an interval inside it always sees the initial value. Use the updater form, or keep the latest value in a ref.

### Go deeper

React 19.2's `useEffectEvent` packages fix 2: a function that always sees the latest props and state, which you can call from an effect without adding it to the dependencies.

## What is the difference between controlled and uncontrolled components?

> Controlled vs Uncontrolled Components

In a **controlled** input, React state is the source of truth: `value` plus `onChange`. In an **uncontrolled** one, the DOM keeps the value, and you read it when you need it (a ref, or `FormData` on submit).

```tsx
const [name, setName] = useState("");
<input value={name} onChange={(e) => setName(e.target.value)} />; // controlled

<form action={(data) => save(data.get("name"))}>                  // uncontrolled
  <input name="name" defaultValue="Jana" />
</form>;
```

Controlled gives instant validation and formatting, and lets you react to every keystroke. Uncontrolled is simpler and faster for big forms; React 19 form actions and libraries like React Hook Form build on it.

### In plain words

Controlled: React state holds the input value. Uncontrolled: the DOM holds it and you read it when you need it, like on submit.
## How do you handle forms and validation in React?

> How do you handle forms and validation in React?

For small forms: controlled inputs and a validation function. For larger ones: React Hook Form with a schema (zod), which shares the same rules with the server. Always validate on the server too; client validation is only for user experience. Show errors next to the field, after blur or submit rather than on every keystroke, and link them with `aria-describedby`.

```tsx
const schema = z.object({ email: z.email(), litres: z.coerce.number().positive() });

function FillForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
  return (
    <form onSubmit={handleSubmit(save)}>
      <input {...register("litres")} aria-invalid={!!errors.litres} />
      {errors.litres && <p role="alert">{errors.litres.message}</p>}
    </form>
  );
}
```

### In plain words

Small forms: controlled inputs and a validate function. Bigger ones: React Hook Form plus a zod schema. And always validate again on the server.

### Go deeper

React 19 adds `<form action>`, `useActionState` and `useFormStatus`, so a server action can validate and return errors with no client form library. Use native attributes (`required`, `type="email"`) as a first line, and disable the submit button while pending to avoid double submits.

## How do you implement routing with react-router-dom?

> How do you implement routing in React using react-router-dom?
> Routing (React topics list)

Define routes that map URLs to components, nest them under layouts that render an `<Outlet />`, and navigate with `<Link>` or `useNavigate`. Read URL parts with `useParams` and `useSearchParams`.

```tsx
const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,         // renders <Outlet />
    children: [
      { index: true, element: <Home /> },
      { path: "tasks/:id", element: <Task />, loader: ({ params }) => getTask(params.id) },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

<RouterProvider router={router} />;
```

### In plain words

You map URLs to components, nest them under layouts, and navigate with `<Link>`. URL params come from `useParams`.

### Go deeper

Use `lazy` on routes for per-route code splitting. Loaders fetch data in parallel with the code, avoiding render-then-fetch waterfalls. In Next.js the router is the file system (`app/tasks/[id]/page.tsx`).

## What is SSR in Next.js, and how do you fetch data there?

> Explain the concept of server-side rendering (SSR) in Next.js.
> How do you fetch data in Next.js using getStaticProps and getServerSideProps?

SSR renders the HTML on the server for each request, so users and crawlers get content immediately, and React then *hydrates* it to make it interactive. Next.js also offers static generation (at build time) and incremental regeneration.

In the **Pages Router**: `getStaticProps` runs at build time (with optional `revalidate` for ISR); `getServerSideProps` runs on every request.

```tsx
export async function getServerSideProps({ params }) {
  const task = await getTask(params.id);
  return task ? { props: { task } } : { notFound: true };
}
```

In the **App Router**, components are Server Components by default and fetch directly with `async`/`await`. Caching decides whether a page is static or dynamic (`"use cache"` with Cache Components), and `<Suspense>` streams the slow parts.

### In plain words

The server renders the HTML so the page shows content immediately, then React hydrates it. In the App Router you just make the component `async` and fetch right there; in the old Pages Router it was `getServerSideProps` and `getStaticProps`.

### Go deeper

Trade-offs: SSR improves first paint and SEO but costs server time per request and adds hydration. Static pages are the fastest and cheapest. Streaming with Suspense lets you send a static shell instantly and fill in per-user parts, which is how this app's pages work.

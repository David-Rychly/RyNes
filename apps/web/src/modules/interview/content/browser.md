## What happens when you click a button?

> "What happens when you click a button?"

1. The OS sends the input to the browser, which **hit-tests** to find the element under the pointer.
2. It fires `pointerdown`, `mousedown`, `pointerup`, `mouseup`, then `click` (plus focus changes).
3. Each event goes through three phases: **capture** (from `window` down to the target), **target**, and **bubble** (back up). Listeners run on the way.
4. Your handler runs as a **task** on the main thread. State updates are made; microtasks (promises) run right after.
5. If nothing called `preventDefault()`, the **default action** happens: submit a form, follow a link, toggle a checkbox.
6. The browser recalculates style, layout and paint, and shows the next frame.

In React, a single root listener receives the native event, and React dispatches it to your component's `onClick` (event delegation), then batches your state updates into one render.

### In plain words

The browser finds the element under the pointer and fires pointer and mouse events, then `click`. The event travels down the DOM (capture) and back up (bubble), your handlers run, and then the default action happens (submit, follow a link) unless you prevented it. Finally the browser re-renders. A slow handler means a laggy click.

### Go deeper

If the handler runs long, the next paint waits; that delay is what **INP** (Interaction to Next Paint) measures. Keep handlers short, yield with `scheduler.yield()`, or move heavy work into a transition or a worker.

## What are event bubbling and capturing?

> Event Bubbling & Capturing (JavaScript topics list)

An event travels down from `window` to the target (the **capture** phase), then back up (the **bubble** phase). Listeners run in the bubble phase by default; pass `{ capture: true }` to run on the way down. `stopPropagation()` stops the journey; `preventDefault()` cancels the default action. They're different things.

```js
document.body.addEventListener("click", () => console.log("body, capture"), { capture: true });
button.addEventListener("click", () => console.log("button"));
document.body.addEventListener("click", () => console.log("body, bubble"));
// body, capture → button → body, bubble
```

### In plain words

Events go down from `window` to the target, then bubble back up. Listeners fire on the way up by default; pass `{ capture: true }` to catch them on the way down.

### Go deeper

Some events don't bubble (`focus`, `blur`, `mouseenter`); use the bubbling versions `focusin`/`focusout`, or capture. `e.target` is where the event started; `e.currentTarget` is the element whose listener is running. Avoid `stopPropagation` in components, because it breaks outside-click detection and analytics higher up.

## What is event delegation?

> "Explain event delegation."

Instead of a listener on each child, put **one listener on a parent** and use `event.target` to find which child was clicked. It works because events bubble. It uses less memory and works for children added later.

```js
list.addEventListener("click", (e) => {
  const item = e.target.closest("li[data-id]");
  if (!item || !list.contains(item)) return;
  toggleTask(item.dataset.id);
});
```

### In plain words

One listener on the parent instead of one per child. Thanks to bubbling, it catches clicks on every child, including ones added later.

### Go deeper

`closest()` handles clicks on nested elements (an icon inside the `li`). React has always used delegation internally, at the root container since React 17.

## How do you close a modal when clicking outside it, but not inside?

> How would you close a modal when clicking outside but keep it open when clicking inside?
> Where would you register the event?
> How would you identify whether the click happened inside or outside the modal?

Register a `pointerdown` (or `mousedown`) listener on the **document** while the modal is open. Check whether the event's target is inside the modal's element with `contains()`. Remove the listener when the modal closes.

```tsx
function useClickOutside(ref: RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    function handle(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    }
    document.addEventListener("pointerdown", handle);
    return () => document.removeEventListener("pointerdown", handle);
  }, [ref, onOutside]);
}
```

For a modal with a backdrop, it's simpler: close on a click on the backdrop itself (`e.target === e.currentTarget`). Also close on Esc, trap focus, and return focus to the button that opened it.

### In plain words

Listen on the document while the modal is open and check whether the click target is inside the modal with `contains()`. Use `pointerdown`, and clean the listener up when it closes.

### Go deeper

Use `pointerdown` rather than `click`, so dragging a text selection from inside to outside doesn't close the modal. With portals, the DOM tree differs from the React tree, so check the DOM node (`contains`) and not the React hierarchy. A native `<dialog>` with `showModal()` gives you the top layer, focus trapping, Esc and `::backdrop` for free.

## What is the difference between localStorage, sessionStorage and IndexedDB?

> Difference between localStorage and sessionStorage
> How IndexedDB differs from localStorage for files

- **localStorage**: about 5 MB per origin, strings only, **synchronous** (blocks the main thread), and lasts until cleared. Shared by all tabs of the origin.
- **sessionStorage**: the same API, but scoped to **one tab** and gone when the tab closes.
- **IndexedDB**: an **asynchronous** database for large, structured data: objects, `Blob`s and `File`s without converting to base64, indexes and transactions. Its quota is a share of the disk (often gigabytes), and it works in workers.

So for files, use IndexedDB (or the Origin Private File System). localStorage would need base64 strings (+33% size), hits the 5 MB limit fast, and blocks the UI while reading.

### In plain words

localStorage: small, strings only, sync, and kept until cleared. sessionStorage: the same, but per tab. IndexedDB: async and big, and it stores objects and files. None of them are for tokens, because any script on the page can read them.

### Go deeper

None of these are for secrets: any script on the page (including XSS) can read them. Use `httpOnly` cookies for session tokens. The `storage` event fires in *other* tabs when localStorage changes, which is a simple cross-tab sync. Browsers may evict storage under pressure unless you call `navigator.storage.persist()`.

## What are Web Workers, and when would you use them?

> What are Web Workers and when would you use them?
> What a SharedWorker shares that a worker cannot

A Web Worker runs JavaScript on a **separate thread**, so heavy work doesn't freeze the UI. It has no DOM access and talks to the page with `postMessage`. Use it for parsing large files, image processing, search indexing, encryption, or big calculations.

```js
// main.js
const worker = new Worker(new URL("./sum.worker.js", import.meta.url), { type: "module" });
worker.postMessage(bigArray);
worker.onmessage = (e) => console.log("total", e.data);

// sum.worker.js
self.onmessage = (e) => self.postMessage(e.data.reduce((a, b) => a + b, 0));
```

A **dedicated** worker belongs to one page. A **SharedWorker** is one instance shared by all tabs of the same origin, connected through `port`s, so it can share one WebSocket connection, one cache or one state across tabs.

### In plain words

A background thread for heavy work, so the UI doesn't freeze. No DOM access; you talk to it with `postMessage`.

### Go deeper

Messages are copied with structured clone. For large binary data, *transfer* it (`postMessage(buf, [buf])`) to move it without copying. `SharedArrayBuffer` gives real shared memory but needs cross-origin isolation headers. Libraries like Comlink make workers feel like async function calls. Service workers are different: they sit between the page and the network (offline, caching, push).

## How do you sync state across browser tabs?

> What BroadcastChannel syncs across tabs

`BroadcastChannel` sends messages to every tab, window, iframe and worker of the **same origin** listening on the same channel name. Use it for signing out everywhere, syncing a cart, or telling other tabs that data changed.

```js
const channel = new BroadcastChannel("session");

channel.postMessage({ type: "signed-out" });
channel.onmessage = (e) => {
  if (e.data.type === "signed-out") location.assign("/login");
};
```

It only sends messages; it doesn't store anything. A tab opened later gets nothing, so keep the real state in storage or on the server.

### In plain words

`BroadcastChannel`: every tab of the same origin on the same channel gets the message. It's a message bus, not storage.

### Go deeper

Alternatives: the `storage` event (fires in other tabs on a localStorage change), a SharedWorker (shared state plus logic), and the Web Locks API (`navigator.locks`) to elect one "leader" tab that holds a single WebSocket connection for all of them.

## What is a Progressive Web App, and what are its benefits?

> Explain Progressive Web Apps (PWAs) and their benefits.

A PWA is a website that can be **installed** and behaves like an app: a **web app manifest** (name, icons, start URL, display mode), a **service worker** (offline support, caching, push notifications), and HTTPS. Benefits: one codebase for every device, installable without an app store, works offline or on poor connections, fast repeat visits from cache, and instant updates.

```json
{
  "name": "Family App",
  "start_url": "/",
  "display": "standalone",
  "icons": [{ "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }]
}
```

This app is a PWA: it has a manifest, a service worker with an offline page, and an update banner.

### In plain words

A website plus a manifest and a service worker, so it can be installed, open full-screen, work offline and send push notifications. One codebase, no app store, instant updates. This app is one.

### Go deeper

Caching strategies: *cache first* for static assets, *network first* for HTML and API data, *stale-while-revalidate* for things that may be a bit old. Version your caches so an update doesn't serve old code forever. iOS supports install and web push (16.4+), but with limits on background work.

## How would you optimise a slow frontend application?

> "How would you optimize a slow frontend application?"
> How would you optimize a large React application?
> How do you optimize React applications for performance?
> How do you optimize web performance and reduce load times?

**Measure first**, then fix the biggest problem. Ask whether it's slow to **load** or slow to **use**.

Slow to load (LCP, bundle size):

- Ship less JavaScript: code-split routes, lazy-load heavy widgets, drop or replace big dependencies (check with a bundle analyser).
- Render on the server or statically, and stream with Suspense.
- Optimise images (AVIF/WebP, correct sizes, `loading="lazy"`, `fetchpriority="high"` for the LCP image) and fonts (`font-display`, subsetting, preload).
- Cache with a CDN and long-lived hashed assets; compress (Brotli); use HTTP/2 or HTTP/3.

Slow to use (INP, jank):

- Find expensive renders with the React Profiler; keep state local, memoise expensive children, and virtualise long lists.
- Break up long tasks; move heavy work to Web Workers.
- Debounce or throttle input handlers; avoid layout thrashing.

Then guard it: performance budgets in CI (Lighthouse CI, bundle size limits) and real-user monitoring of Core Web Vitals.

### In plain words

Measure first. Then figure out whether it's slow to load (too much JS, big images, waterfalls) or slow to use (expensive renders, long tasks). Fix the biggest thing, measure again, and add a budget so it doesn't come back.

### Go deeper

Core Web Vitals targets at the 75th percentile: **LCP** under 2.5 s, **INP** under 200 ms, **CLS** under 0.1. Lab tools (Lighthouse) are for debugging; field data (CrUX, RUM) is what users actually feel. Name concrete wins from your own projects, with numbers.

## The initial load takes 5 seconds. What do you measure first?

> Your React application's initial load takes 5 seconds. What would you measure first and how would you optimize it?
> 1️⃣5️⃣ 5-second load time

First find **where** the 5 seconds go, on a realistic device and network (throttled mid-range phone):

1. **Network waterfall** (DevTools Network): a slow TTFB means the server or backend; huge JS or CSS bundles; render-blocking resources; request chains (HTML → JS → API → data).
2. **Performance panel / Lighthouse**: LCP and which element it is, long tasks from parsing and executing JavaScript, hydration time.
3. **Bundle analyser**: which dependencies dominate.

Typical fixes, by what you find:

- Big bundle: route-level code splitting, lazy-load below-the-fold widgets, tree-shake, replace heavy libraries.
- Fetch waterfall (render, then fetch): fetch on the server or in route loaders in parallel; preload critical data.
- Slow server: cache, add a CDN, render statically, stream the slow parts.
- Large LCP image: compress it, size it correctly, `fetchpriority="high"`, preload.
- A blank client-rendered page: SSR or SSG, so HTML shows before JavaScript runs.

### In plain words

Throttle to a mid-range phone, open the Network panel and Lighthouse, and see where the time goes: slow server response, a huge bundle, or a fetch waterfall (HTML → JS → API → data). Each one has a different fix.

### Go deeper

Separate *first visit* from *repeat visit*: caching headers and a service worker can make repeat loads near-instant. Report the improvement in user-centric metrics (LCP, time to interactive) at p75 from real users, not just one Lighthouse run.

## How do you make a site load fast for a global audience?

> What strategies would you use to improve page load time for a global audience?

Physics is the problem: every round trip from Prague to Sydney costs ~300 ms. So:

- Serve static assets and cacheable HTML from a **CDN** close to users.
- Render at the **edge** or cache pages at the edge (static generation, ISR); keep dynamic data close to its database, or replicate read data regionally.
- **Cut round trips**: HTTP/3, TLS 1.3, `preconnect` to critical origins, inline critical CSS, avoid request chains.
- Make the payload small: compression, modern image formats, less JavaScript.
- Design for slow networks too: test with throttling, and use a service worker for repeat visits.

### In plain words

Latency is the killer: every round trip to the other side of the world is about 300 ms. Put static assets and cacheable pages on a CDN, render at the edge where you can, and cut round trips with preconnect, HTTP/3 and fewer chained requests.

### Go deeper

Watch for third-party scripts hosted in one region and for blocking font loads. Localise properly (`hreflang`, region-specific content) without redirect chains. Measure field data per country, because a global p75 hides your worst regions.

## How do you lazy-load and code-split in React?

> How do you implement lazy loading and code splitting in React?

Code splitting breaks the bundle into chunks loaded on demand, so users download only the code for what they see. Split by **route** first, then by heavy, rarely used components (charts, editors, modals).

```tsx
const ReportChart = lazy(() => import("./report-chart"));

function Report() {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <ReportChart />
    </Suspense>
  );
}
```

For images and iframes use `loading="lazy"`; for content below the fold, `IntersectionObserver`.

### In plain words

`lazy` plus `Suspense` splits a component into its own chunk that loads only when it's rendered. Split by route first, then by heavy widgets.

### Go deeper

Prefetch likely next chunks (on hover or idle) so lazy loading doesn't make navigation feel slow; Next.js `<Link>` prefetches routes automatically. Don't over-split: lots of tiny chunks add request overhead. In Next.js use `next/dynamic` (with `ssr: false` for browser-only components).

## How do you render 10,000 or 100,000 rows without freezing the UI?

> How would you optimize a React application rendering 100k+ items in a list?
> You have a table with 10,000 rows and the UI becomes slow. What would you do?
> You need to render a large dataset without blocking the main thread—how do you approach it?
> 🔟 10,000-row table

1. **Don't render what isn't visible: virtualise.** Render only the ~30 rows in the viewport plus a buffer, and fake the full scroll height. Use TanStack Virtual or react-window.
2. **Do less in the browser**: paginate or load more on scroll, and filter, sort and search **on the server**, so the client never holds 100k rows.
3. **Keep rows cheap**: `memo` the row with stable props, avoid inline objects, and give each row a stable `key`.
4. **Keep the main thread free**: sort or filter large data in a Web Worker, wrap expensive updates in `useTransition`, and debounce filter inputs.

```tsx
const rowVirtualizer = useVirtualizer({
  count: rows.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 40,
});

<div ref={parentRef} style={{ height: 600, overflow: "auto" }}>
  <div style={{ height: rowVirtualizer.getTotalSize(), position: "relative" }}>
    {rowVirtualizer.getVirtualItems().map((v) => (
      <Row key={rows[v.index].id} row={rows[v.index]} style={{ transform: `translateY(${v.start}px)` }} />
    ))}
  </div>
</div>
```

### In plain words

Virtualise: only render the 30 or so rows that are visible and swap them as you scroll. Better still, paginate and filter on the server so the client never holds 100k rows.

### Go deeper

Virtualisation trade-offs: the browser's find-in-page and screen readers only see rendered rows (use `aria-rowcount`/`aria-rowindex`), and variable row heights need measuring. CSS `content-visibility: auto` is a cheap middle ground for long documents.

## How do you find and fix memory leaks in a frontend app?

> How do you find memory leaks in a frontend application?
> How do you prevent memory leaks?
> You notice a memory leak in a production SPA—how do you identify and fix it?

**Find**: in Chrome DevTools Memory, take a heap snapshot, repeat the suspected action several times (open and close a modal, navigate back and forth), take another, and compare. Look at what grows: *Detached* DOM nodes, arrays and maps that keep growing, listeners. The Performance Monitor shows heap size and DOM node counts climbing over time. In production, watch `performance.memory` (Chrome) or crash reports from long-running sessions.

**Common causes and fixes**:

- Event listeners, intervals or subscriptions not removed: clean them up in `useEffect`'s return.
- Detached DOM nodes still referenced from JavaScript (a cache, a closure): drop the references, or use `WeakMap`.
- Unbounded caches or stores: cap them (LRU) or expire entries.
- Closures in long-lived callbacks holding big objects.
- Third-party widgets not destroyed on unmount: call their `destroy()`.

```tsx
useEffect(() => {
  const onResize = () => setWidth(window.innerWidth);
  window.addEventListener("resize", onResize);
  const id = setInterval(poll, 5000);
  return () => {
    window.removeEventListener("resize", onResize);
    clearInterval(id);
  };
}, []);
```

### In plain words

Take a heap snapshot, repeat the action a few times, take another, and compare what grew. It's almost always something not cleaned up: listeners, intervals, subscriptions, or caches that only grow.

### Go deeper

`AbortController` can remove many listeners at once: `addEventListener("x", fn, { signal })`, then one `controller.abort()`. Use the "Allocation instrumentation on timeline" profile to see which code allocates the objects that survive.

## How do you debug a performance bottleneck with DevTools?

> How would you debug a performance bottleneck in a React app using DevTools?

1. **Reproduce** with CPU throttling (4–6×) on a production build; development builds are much slower.
2. **React DevTools Profiler**: record the slow interaction and read the flame chart. Which components rendered, how long each took, and why ("Why did this render?" setting). Look for big subtrees re-rendering for a small change.
3. **Chrome Performance panel**: find long tasks (red corners) and drill into the call tree: your code, React's work, or *Recalculate style* / *Layout* (layout thrashing).
4. Fix the top item, measure again, and repeat.

### In plain words

Use a production build with CPU throttling. Record the slow interaction in the React Profiler to see which components rendered and why, then in the Performance panel to find long tasks. Fix the worst one, record again.

### Go deeper

The React Performance Tracks in Chrome DevTools (React 19.2+) show React's scheduler and component renders alongside the browser timeline. `performance.mark` and `measure` around your own code make it show up in the timeline too. Also check the Network panel: a slow API often looks like a slow UI.

## How would you handle a large number of images?

> How would you handle a large number of images?

Store them in object storage (S3, R2), not on the app server, and serve them through a **CDN** with long cache headers. Generate the right sizes and formats (AVIF/WebP) at upload time or with an image CDN (`next/image`, Cloudinary, imgix), and let the browser choose with `srcset` and `sizes`. On the page, lazy-load images below the fold, reserve their space with `width`/`height` or `aspect-ratio` to avoid layout shift, and show a blurred placeholder.

```html
<img
  src="/photos/garden-800.avif"
  srcset="/photos/garden-400.avif 400w, /photos/garden-800.avif 800w, /photos/garden-1600.avif 1600w"
  sizes="(min-width: 768px) 50vw, 100vw"
  width="800" height="600" loading="lazy" decoding="async" alt="The garden in June"
/>
```

### In plain words

Store them in object storage behind a CDN, generate sizes and modern formats, let the browser pick with `srcset`, lazy-load anything below the fold, and set width and height so nothing jumps.

### Go deeper

Upload directly from the browser to storage with pre-signed URLs, so files don't pass through your API. For huge galleries, combine virtualisation with lazy loading. Strip EXIF metadata (GPS location) from user uploads for privacy.

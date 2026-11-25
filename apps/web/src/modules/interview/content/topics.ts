/** A topic page: one Markdown file in this folder, `<id>.md`. */
export type TopicMeta = { id: string; title: string; summary: string };

export type TopicGroup = { title: string; topics: readonly TopicMeta[] };

// Index page order. Each topic's questions live in `<id>.md`; see `lib/parse.ts` for the format.
export const TOPIC_GROUPS: readonly TopicGroup[] = [
  {
    title: "JavaScript",
    topics: [
      { id: "javascript", title: "The language", summary: "Scope, closures, prototypes, copying, modules" },
      { id: "async", title: "Async and the event loop", summary: "Promises, microtasks, output puzzles, retries" },
      { id: "typescript", title: "TypeScript", summary: "Types vs interfaces, generics, utility types" },
    ],
  },
  {
    title: "React",
    topics: [
      { id: "react", title: "Rendering and hooks", summary: "Re-renders, effects, refs, keys, forms, routing" },
      { id: "react-state", title: "State and data fetching", summary: "Redux, Context, React Query, race conditions" },
    ],
  },
  {
    title: "The web platform",
    topics: [
      { id: "html-css", title: "HTML and CSS", summary: "Positioning, layout, responsive, Tailwind, a11y" },
      { id: "browser", title: "Browser and DOM", summary: "Events, storage, workers, tabs, PWAs" },
      { id: "performance", title: "Performance", summary: "Load time, big lists, memory leaks, DevTools" },
      { id: "security", title: "Security and auth", summary: "XSS, CSP, JWT, protected routes, RBAC" },
    ],
  },
  {
    title: "Engineering",
    topics: [
      { id: "testing", title: "Testing and debugging", summary: "Unit to e2e, production errors, incidents" },
      { id: "architecture", title: "Architecture and system design", summary: "Large apps, scaling, caching, editors" },
      { id: "backend", title: "APIs and Node.js", summary: "REST, GraphQL, status codes, threads, middleware" },
      { id: "tools", title: "Git, tooling and AI", summary: "Git, package managers, AI tools, Figma, Angular" },
    ],
  },
  {
    title: "Coding rounds",
    topics: [
      { id: "coding", title: "Coding challenges", summary: "Flatten, debounce, throttle, DOM traversal" },
      { id: "machine-coding", title: "Build a component", summary: "Stopwatch, autocomplete, table, modal, upload" },
    ],
  },
];

export const TOPICS: readonly TopicMeta[] = TOPIC_GROUPS.flatMap((group) => group.topics);

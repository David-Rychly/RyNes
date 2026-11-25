import { CODE_BLOCK_CLASS } from "./markdown/constants";
import type { PopularQuestion, QuestionView, TopicSummaryGroup } from "./types";

// Stories can't run the server-side highlighter, so code here is plain, in the same frame.
function Code({ children }: { children: string }) {
  return (
    <div className={CODE_BLOCK_CLASS}>
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  );
}

export const questions: QuestionView[] = [
  {
    slug: "var-let-const",
    title: "What is the difference between var, let and const?",
    asked: [
      "Difference between let, var, const?",
      "Difference between var, let, and const",
      "Explain the difference between var, let, and const in JavaScript.",
    ],
    answer: (
      <>
        <p>
          <code>var</code> is function-scoped and hoisted as <code>undefined</code>. <code>let</code> and{" "}
          <code>const</code> are block-scoped and wait in the temporal dead zone until their line runs.
        </p>
        <Code>{`console.log(a); // undefined\nvar a = 1;\n\nconsole.log(b); // ReferenceError\nlet b = 2;`}</Code>
      </>
    ),
    plain: (
      <>
        <p>
          Honestly, just use <code>const</code> by default and <code>let</code> when you need to reassign.{" "}
          <code>var</code> leaks out of blocks, so it bites you in loops and ifs.
        </p>
        <Code>{`console.log(a); // undefined\nvar a = 1;\n\nconsole.log(b); // ReferenceError\nlet b = 2;`}</Code>
      </>
    ),
    deeper: <p>With var every loop callback shares one i; let creates a fresh binding per iteration.</p>,
  },
  {
    slug: "splice",
    title: "What does splice() return? (output question)",
    asked: ["169/500) What gets logged to the console when this code executes? `fruits.splice(1, 2, 'kiwi', 'mango')`"],
    answer: <p>It mutates the array and returns the removed items: two items out, two in, so the length stays 4.</p>,
    plain: null,
    deeper: null,
  },
];

export const groups: TopicSummaryGroup[] = [
  {
    title: "JavaScript",
    topics: [
      { id: "javascript", title: "The language", summary: "Scope, closures, prototypes, copying, modules", count: 19 },
      { id: "async", title: "Async and the event loop", summary: "Promises, microtasks, output puzzles", count: 11 },
    ],
  },
  {
    title: "React",
    topics: [
      { id: "react", title: "Rendering and hooks", summary: "Re-renders, effects, refs, keys, forms", count: 20 },
      { id: "react-state", title: "State and data fetching", summary: "Redux, Context, React Query", count: 16 },
    ],
  },
];

export const popular: PopularQuestion[] = [
  { topicId: "async", topicTitle: "Async and the event loop", slug: "event-loop", title: "How does the event loop work?", timesAsked: 9 },
  { topicId: "react-state", topicTitle: "State and data fetching", slug: "cart", title: "In a shopping cart, what goes into Redux and what stays local?", timesAsked: 8 },
  { topicId: "javascript", topicTitle: "The language", slug: "closures", title: "What are closures and why do we need them?", timesAsked: 9 },
];

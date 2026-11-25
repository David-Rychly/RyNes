import "server-only";
import architecture from "./content/architecture.md";
import async from "./content/async.md";
import backend from "./content/backend.md";
import browser from "./content/browser.md";
import coding from "./content/coding.md";
import htmlCss from "./content/html-css.md";
import javascript from "./content/javascript.md";
import machineCoding from "./content/machine-coding.md";
import performance from "./content/performance.md";
import reactState from "./content/react-state.md";
import react from "./content/react.md";
import security from "./content/security.md";
import testing from "./content/testing.md";
import tools from "./content/tools.md";
import typescript from "./content/typescript.md";
import { TOPICS, type TopicMeta } from "./content/topics";
import { parseQuestions, type Question } from "./lib/parse";

// Bundled as strings (`*.md` is a raw module in next.config.ts), so nothing reads the disk at runtime.
const SOURCES: Record<string, string> = {
  javascript,
  async,
  typescript,
  react,
  "react-state": reactState,
  "html-css": htmlCss,
  browser,
  performance,
  security,
  testing,
  architecture,
  backend,
  tools,
  coding,
  "machine-coding": machineCoding,
};

export type Topic = TopicMeta & { questions: Question[] };

const ALL: Topic[] = TOPICS.map((meta) => ({ ...meta, questions: parseQuestions(SOURCES[meta.id] ?? "") }));

export function getTopics(): readonly Topic[] {
  return ALL;
}

export function getTopic(id: string): Topic | undefined {
  return ALL.find((topic) => topic.id === id);
}

import type { ReactNode } from "react";

/** A question ready to show: the answer is already rendered (Markdown on the server, plain JSX in stories). */
export type QuestionView = {
  slug: string;
  title: string;
  asked: string[];
  answer: ReactNode;
  deeper: ReactNode | null;
};

/** A topic in lists and navigation. */
export type TopicSummary = { id: string; title: string; summary: string; count: number };

export type TopicSummaryGroup = { title: string; topics: TopicSummary[] };

/** A frequently asked question, linked from the index page. */
export type PopularQuestion = { topicId: string; topicTitle: string; slug: string; title: string; timesAsked: number };

export const topicHref = (topicId: string, slug?: string) => `/interview/${topicId}${slug ? `#${slug}` : ""}`;

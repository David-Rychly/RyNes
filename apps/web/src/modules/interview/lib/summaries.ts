import type { TopicGroup } from "../content/topics";
import type { PopularQuestion, TopicSummaryGroup } from "../components/types";
import type { Question } from "./parse";

type TopicWithQuestions = { id: string; title: string; summary: string; questions: Question[] };

/** The index groups, with each topic's question count. */
export function toSummaryGroups(groups: readonly TopicGroup[], topics: readonly TopicWithQuestions[]): TopicSummaryGroup[] {
  const count = new Map(topics.map((topic) => [topic.id, topic.questions.length]));
  return groups.map((group) => ({
    title: group.title,
    topics: group.topics.map((meta) => ({ ...meta, count: count.get(meta.id) ?? 0 })),
  }));
}

/** The questions asked in the most different ways, most first; ties keep topic order. */
export function mostAsked(topics: readonly TopicWithQuestions[], limit = 6): PopularQuestion[] {
  return topics
    .flatMap((topic) =>
      topic.questions.map((q) => ({
        topicId: topic.id,
        topicTitle: topic.title,
        slug: q.slug,
        title: q.title,
        timesAsked: q.asked.length,
      })),
    )
    .filter((q) => q.timesAsked > 1)
    .sort((a, b) => b.timesAsked - a.timesAsked)
    .slice(0, limit);
}

export const countQuestions = (topics: readonly TopicWithQuestions[]) =>
  topics.reduce((sum, topic) => sum + topic.questions.length, 0);

export const countWordings = (topics: readonly TopicWithQuestions[]) =>
  topics.reduce((sum, topic) => sum + topic.questions.reduce((n, q) => n + q.asked.length, 0), 0);

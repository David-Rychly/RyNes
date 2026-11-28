import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { getTopic, getTopics } from "./api";
import { Markdown } from "./components/markdown";
import { QuestionList } from "./components/question-list";
import { TopicLinks } from "./components/topic-index";
import type { QuestionView } from "./components/types";
import { TOPIC_GROUPS, TOPICS } from "./content/topics";
import type { Question } from "./lib";
import { toSummaryGroups } from "./lib";
import { interviewModule } from "./module";

type Props = { params: Promise<{ topic: string }> };

/** Every topic is built at build time. */
export function generateStaticParams() {
  return TOPICS.map((topic) => ({ topic: topic.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = getTopic((await params).topic);
  return { title: `${topic?.title ?? interviewModule.name} · Family App` };
}

const toView = (question: Question): QuestionView => ({
  ...question,
  answer: <Markdown>{question.answer}</Markdown>,
  plain: question.plain ? <Markdown>{question.plain}</Markdown> : null,
  deeper: question.deeper ? <Markdown>{question.deeper}</Markdown> : null,
});

export default async function TopicPage({ params }: Props) {
  const topic = getTopic((await params).topic);
  if (!topic) notFound();

  return (
    <section className="flex flex-col gap-8">
      <PageHeader module={interviewModule} back title={topic.title} description={topic.summary} />
      <div className="grid max-w-6xl items-start gap-stack lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)]">
        <QuestionList questions={topic.questions.map(toView)} />
        <TopicLinks groups={toSummaryGroups(TOPIC_GROUPS, getTopics())} currentId={topic.id} />
      </div>
    </section>
  );
}
